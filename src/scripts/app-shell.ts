const AGE_COOKIE = 'magister_age_14';
const AGE_MAX_AGE = 60 * 60 * 24 * 365 * 2;
const BOOT_MIN_MS = 480;
const BOOT_FADE_MS = 280;
const SUIT_STACK_ORDER = ['hearts', 'diamonds', 'clubs', 'spades'] as const;
const SUIT_REORDER_MS = 880;
const SUIT_REORDER_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
import { mountInstructionCards } from './instruction-cards';
import { parseRoomFromLocation } from './online-table';

const SAVE_KEY = 'magister-play-v1';

type AppSave = { worlds?: boolean; birthday?: boolean };

function worldsCleared(): boolean {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw) as AppSave;
    return data.worlds === true || data.birthday === true;
  } catch {
    return false;
  }
}

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, maxAge: number): void {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

function hasAgeGate(): boolean {
  return readCookie(AGE_COOKIE) === '1';
}

function preload(urls: string[]): Promise<void> {
  const tasks = urls.map(
    (url) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = url;
      }),
  );
  return Promise.all(tasks).then(() => undefined);
}

export function mountAppShell(): void {
  const root = document.querySelector<HTMLElement>('[data-app]');
  if (!root || root.dataset.ready === '1') return;
  root.dataset.ready = '1';

  const boot = root.querySelector<HTMLElement>('[data-app-boot]');
  const ageGate = root.querySelector<HTMLElement>('[data-app-age]');
  const ageBlocked = root.querySelector<HTMLElement>('[data-app-age-blocked]');
  const hub = root.querySelector<HTMLElement>('[data-app-hub]');
  const lockSheet = root.querySelector<HTMLElement>('[data-app-lock]');
  const pileWrap = root.querySelector<HTMLElement>('[data-deckpile-wrap]');
  const pileRig = root.querySelector<HTMLElement>('[data-pile-rig]');
  const langMenu = root.querySelector<HTMLElement>('[data-lang-menu]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  type PanelId = 'deck' | 'deck-ranks' | 'deck-courts' | 'cards' | 'learn' | 'play' | 'instructions' | 'online' | 'buy';

  const panels: Record<PanelId, HTMLElement | null> = {
    deck: root.querySelector<HTMLElement>('[data-panel="deck"]'),
    'deck-ranks': root.querySelector<HTMLElement>('[data-panel="deck-ranks"]'),
    'deck-courts': root.querySelector<HTMLElement>('[data-panel="deck-courts"]'),
    cards: root.querySelector<HTMLElement>('[data-panel="cards"]'),
    learn: root.querySelector<HTMLElement>('[data-panel="learn"]'),
    play: root.querySelector<HTMLElement>('[data-panel="play"]'),
    instructions: root.querySelector<HTMLElement>('[data-panel="instructions"]'),
    online: root.querySelector<HTMLElement>('[data-panel="online"]'),
    buy: root.querySelector<HTMLElement>('[data-panel="buy"]'),
  };

  let panelReturn: PanelId | null = null;
  let deckSubmenuPending: false | 'deck' | 'suits' = false;

  const instructions = mountInstructionCards(root.querySelector<HTMLElement>('[data-instruction-root]'));

  document.documentElement.classList.add('mag-app-active');
  document.body.classList.add('mag-app-body');

  function resetPile(): void {
    root.querySelectorAll<HTMLElement>('[data-pile-stack] .mag-app-deckpile__card').forEach((card) => {
      collapsePileCard(card);
    });
  }

  function getSuitsStack(): HTMLElement | null {
    return root.querySelector<HTMLElement>('[data-pile-stack="suits"]');
  }

  function readSuitStackOrder(stack: HTMLElement): string[] {
    const raw = stack.dataset.suitOrder;
    if (!raw) return [...SUIT_STACK_ORDER];
    const ids = raw.split(',').filter(Boolean);
    if (ids.length !== SUIT_STACK_ORDER.length) return [...SUIT_STACK_ORDER];
    return ids;
  }

  function applySuitStackOrder(order: string[], skipId?: string): void {
    const stack = getSuitsStack();
    if (!stack) return;
    order.forEach((id, pileI) => {
      if (skipId && id === skipId) return;
      const pileCard = stack.querySelector<HTMLElement>(`[data-suit-world="${id}"]`);
      if (!pileCard) return;
      pileCard.style.setProperty('--pile-i', String(pileI));
      stack.appendChild(pileCard);
    });
    if (!skipId) {
      stack.dataset.suitOrder = order.join(',');
    }
  }

  function commitSuitStackOrder(order: string[]): void {
    const stack = getSuitsStack();
    if (!stack) return;
    order.forEach((id, pileI) => {
      const pileCard = stack.querySelector<HTMLElement>(`[data-suit-world="${id}"]`);
      if (!pileCard) return;
      pileCard.style.setProperty('--pile-i', String(pileI));
      stack.appendChild(pileCard);
    });
    stack.dataset.suitOrder = order.join(',');
  }

  function readPileShiftPx(card: HTMLElement): number {
    const raw = card.style.getPropertyValue('--pile-shift').trim();
    return raw ? Number.parseFloat(raw) || 0 : 0;
  }

  function readPileRotDeg(card: HTMLElement): number {
    const raw = card.style.getPropertyValue('--pile-rot').trim().replace('deg', '');
    return raw ? Number.parseFloat(raw) || 0 : 0;
  }

  function suitTravelTransform(shiftPx: number, peelPx: number, pileI: number, pileStepPx: number, rotDeg: number): string {
    const y = pileI * pileStepPx;
    return `translate(calc(-50% + ${shiftPx}px + ${peelPx}px), ${y}px) rotate(${rotDeg}deg)`;
  }

  function resetSuitStackOrder(): void {
    commitSuitStackOrder([...SUIT_STACK_ORDER]);
  }

  let activeSuitTravel: Animation | null = null;

  function bringSuitCardToFront(card: HTMLElement): void {
    const suitId = card.dataset.suitWorld;
    const stack = card.closest<HTMLElement>('[data-pile-stack="suits"]');
    if (!suitId || !stack) return;
    if (card.classList.contains('is-suit-traveling') || stack.dataset.suitReordering === '1') return;

    const order = readSuitStackOrder(stack);
    const idx = order.indexOf(suitId);
    if (idx === -1) return;

    if (idx === order.length - 1) {
      if (card.classList.contains('is-expanded')) collapsePileCard(card);
      else setPileExpanded(card);
      return;
    }

    const newOrder = [...order.slice(0, idx), ...order.slice(idx + 1), suitId];
    const toI = newOrder.length - 1;

    if (reduceMotion) {
      commitSuitStackOrder(newOrder);
      return;
    }

    activeSuitTravel?.cancel();
    stack.dataset.suitReordering = '1';
    stack.querySelectorAll<HTMLElement>('.mag-app-deckpile__card.is-expanded').forEach(collapsePileCard);

    const cardsInStack = [...stack.querySelectorAll<HTMLElement>('.mag-app-deckpile__card--suit')];
    const measuredStep =
      cardsInStack.length >= 2
        ? cardsInStack[1].offsetTop - cardsInStack[0].offsetTop
        : Number.parseFloat(getComputedStyle(stack).getPropertyValue('--pile-step'));
    const pileStep = Number.isFinite(measuredStep) && measuredStep > 0 ? measuredStep : 56;
    const shiftPx = readPileShiftPx(card);
    const rotDeg = readPileRotDeg(card);
    const peelPx = 52;
    let stackShiftTimer = 0;
    let finished = false;

    const finish = (): void => {
      if (finished) return;
      finished = true;
      window.clearTimeout(stackShiftTimer);
      travel.cancel();
      activeSuitTravel = null;
      card.classList.remove('is-suit-traveling');
      card.style.removeProperty('z-index');
      stack.classList.remove('is-suit-shuffle');
      delete stack.dataset.suitReordering;
      commitSuitStackOrder(newOrder);
    };

    stack.classList.add('is-suit-shuffle');
    card.classList.add('is-suit-traveling');

    const travel = card.animate(
      [
        {
          transform: suitTravelTransform(shiftPx, 0, idx, pileStep, rotDeg),
          zIndex: `${idx + 1}`,
        },
        {
          transform: suitTravelTransform(shiftPx, peelPx, idx, pileStep, rotDeg * 0.35 + 4),
          zIndex: '30',
          offset: 0.26,
        },
        {
          transform: suitTravelTransform(shiftPx, peelPx, toI, pileStep, rotDeg * 0.25 + 3),
          zIndex: '30',
          offset: 0.58,
        },
        {
          transform: suitTravelTransform(shiftPx, peelPx * 0.28, toI, pileStep, rotDeg * 0.12 + 1),
          zIndex: '30',
          offset: 0.82,
        },
        {
          transform: suitTravelTransform(shiftPx, 0, toI, pileStep, rotDeg),
          zIndex: `${toI + 1}`,
        },
      ],
      {
        duration: SUIT_REORDER_MS,
        easing: SUIT_REORDER_EASE,
        fill: 'forwards',
      },
    );

    activeSuitTravel = travel;
    travel.onfinish = () => finish();

    stackShiftTimer = window.setTimeout(() => {
      applySuitStackOrder(newOrder, suitId);
    }, Math.round(SUIT_REORDER_MS * 0.26));
  }

  function flushDeckSubmenuMotion(): void {
    if (!pileWrap || reduceMotion) return;
    pileWrap.classList.add('is-deck-submenu--instant');
    requestAnimationFrame(() => {
      pileWrap?.classList.remove('is-deck-submenu--instant');
    });
  }

  function useInstantDeckMotion(options?: { instant?: boolean }): boolean {
    return Boolean(options?.instant || reduceMotion);
  }

  function enterDeckSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap) return;
    resetPile();
    if (useInstantDeckMotion(options)) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.remove('is-suits-submenu');
    pileWrap.classList.add('is-deck-submenu');
    if (useInstantDeckMotion(options)) flushDeckSubmenuMotion();
  }

  function enterSuitsSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap) return;
    resetSuitStackOrder();
    resetPile();
    if (useInstantDeckMotion(options)) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.add('is-deck-submenu', 'is-suits-submenu');
    if (useInstantDeckMotion(options)) flushDeckSubmenuMotion();
  }

  function exitSuitsSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap?.classList.contains('is-suits-submenu')) return;
    resetPile();
    if (useInstantDeckMotion(options)) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.remove('is-suits-submenu');
    if (useInstantDeckMotion(options)) flushDeckSubmenuMotion();
  }

  function exitDeckSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap?.classList.contains('is-deck-submenu')) return;
    deckSubmenuPending = false;
    resetPile();
    if (useInstantDeckMotion(options)) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.remove('is-deck-submenu', 'is-suits-submenu');
    if (useInstantDeckMotion(options)) flushDeckSubmenuMotion();
  }

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  function blurPileCard(card: HTMLElement): void {
    if (document.activeElement === card) card.blur();
  }

  function collapsePileCard(card: HTMLElement): void {
    card.classList.remove('is-expanded');
    card.setAttribute('aria-expanded', 'false');
    blurPileCard(card);
  }

  function setPileExpanded(card: HTMLElement): void {
    const stack = card.closest<HTMLElement>('[data-pile-stack]');
    if (!stack) return;
    const prev = stack.querySelector<HTMLElement>('.mag-app-deckpile__card.is-expanded');
    if (prev && prev !== card) collapsePileCard(prev);
    stack.querySelectorAll<HTMLElement>('.mag-app-deckpile__card').forEach((el) => {
      const on = el === card;
      el.classList.toggle('is-expanded', on);
      el.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }

  function paintLocks(): void {
    const open = worldsCleared();
    root.querySelectorAll<HTMLElement>('[data-door][data-locked-until="worlds"]').forEach((door) => {
      door.classList.toggle('is-locked', !open);
      door.toggleAttribute('aria-disabled', !open);
    });
  }

  function hidePanels(): void {
    Object.values(panels).forEach((panel) => {
      if (panel) panel.hidden = true;
    });
  }

  function showHub(): void {
    panelReturn = null;
    if (ageGate) ageGate.hidden = true;
    if (ageBlocked) ageBlocked.hidden = true;
    hidePanels();
    if (hub) hub.hidden = false;
    paintLocks();
    resetPile();
    const submenuPending = deckSubmenuPending;
    deckSubmenuPending = false;
    if (submenuPending === 'suits') {
      enterDeckSubmenu({ instant: true });
      enterSuitsSubmenu({ instant: true });
    } else if (submenuPending === 'deck') {
      enterDeckSubmenu({ instant: true });
    } else {
      exitDeckSubmenu({ instant: true });
    }
  }

  function showPanel(name: PanelId, returnTo?: PanelId | null): void {
    const panel = panels[name];
    if (!panel) return;
    if (returnTo !== undefined) panelReturn = returnTo;
    if (pileWrap?.classList.contains('is-suits-submenu')) {
      deckSubmenuPending = 'suits';
    } else if (pileWrap?.classList.contains('is-deck-submenu')) {
      deckSubmenuPending = 'deck';
    }
    if (hub) hub.hidden = true;
    hidePanels();
    panel.hidden = false;
    panel.scrollIntoView({ block: 'start', behavior: 'auto' });
  }

  function openLock(): void {
    if (!lockSheet) return;
    lockSheet.hidden = false;
    lockSheet.querySelector<HTMLElement>('[data-app-lock-title]')?.focus({ preventScroll: true });
  }

  function closeLock(): void {
    if (lockSheet) lockSheet.hidden = true;
  }

  function closeLangMenu(): void {
    if (!langMenu) return;
    langMenu.hidden = true;
    root.querySelector<HTMLButtonElement>('[data-lang-toggle]')?.setAttribute('aria-expanded', 'false');
  }

  function toggleLangMenu(): void {
    if (!langMenu) return;
    const open = langMenu.hidden;
    langMenu.hidden = !open;
    root.querySelector<HTMLButtonElement>('[data-lang-toggle]')?.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function openGame(game: string): void {
    showPanel('play');
    window.dispatchEvent(new CustomEvent('magister:open-game', { detail: { game } }));
  }

  function activateDeckItem(card: HTMLElement): void {
    const item = card.dataset.deckItem;
    if (item === 'suits') {
      enterSuitsSubmenu();
      return;
    }
    if (item === 'ranks') {
      showPanel('deck-ranks', 'deck');
      return;
    }
    if (item === 'courts') {
      showPanel('deck-courts', 'deck');
      return;
    }
    if (item === 'catalog') {
      showPanel('cards', 'deck');
    }
  }

  function activateDoor(door: HTMLElement): void {
    const action = door.dataset.door;
    const locked = door.classList.contains('is-locked') || door.getAttribute('aria-disabled') === 'true';
    if (locked && door.dataset.lockedUntil === 'worlds') {
      openLock();
      return;
    }
    if (action === 'deck') {
      enterDeckSubmenu();
      return;
    }
    else if (action === 'learn') showPanel('learn');
    else if (action === 'play') {
      showPanel('play');
      window.dispatchEvent(new CustomEvent('magister:open-play-menu'));
    } else if (action === 'online') {
      showPanel('online');
      panels.online?.dispatchEvent(new CustomEvent('magister:online-warm'));
      panels.online?.dispatchEvent(new CustomEvent('magister:online-resume'));
    }
    else if (action === 'buy') {
      const href = root.dataset.shopLink;
      if (href) window.location.assign(href);
      return;
    }
    else if (action === 'lore') openGame('lore');
  }

  function openOnlineFromInviteLink(): void {
    const roomCode = parseRoomFromLocation();
    if (roomCode) {
      showPanel('online');
      panels.online?.dispatchEvent(new CustomEvent('magister:online-warm'));
      panels.online?.dispatchEvent(new CustomEvent('magister:online-resume'));
    }
  }

  function confirmAge(): void {
    writeCookie(AGE_COOKIE, '1', AGE_MAX_AGE);
    showHub();
    openOnlineFromInviteLink();
  }

  function denyAge(): void {
    if (ageGate) ageGate.hidden = true;
    if (ageBlocked) ageBlocked.hidden = false;
  }

  root.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const langToggle = target.closest<HTMLElement>('[data-lang-toggle]');
    if (langToggle && root.contains(langToggle)) {
      event.preventDefault();
      toggleLangMenu();
      return;
    }

    if (langMenu && !langMenu.hidden && !target.closest('[data-lang-menu], [data-lang-toggle]')) {
      closeLangMenu();
    }

    const actionEl = target.closest<HTMLElement>('[data-app-action]');
    if (!actionEl || !root.contains(actionEl)) return;
    const action = actionEl.dataset.appAction;
    if (action === 'age-yes') {
      confirmAge();
      return;
    }
    if (action === 'age-no') {
      denyAge();
      return;
    }
    if (action === 'deck-submenu-back') {
      if (pileWrap?.classList.contains('is-suits-submenu')) {
        exitSuitsSubmenu();
      } else {
        exitDeckSubmenu();
      }
      return;
    }
    if (action === 'back') {
      if (panels.instructions && !panels.instructions.hidden) instructions.reset();
      if (panels.online && !panels.online.hidden) {
        panels.online.dispatchEvent(new CustomEvent('magister:online-stop'));
      }
      if (panelReturn === 'deck') {
        panelReturn = null;
        deckSubmenuPending = 'deck';
        showHub();
        return;
      }
      showHub();
      return;
    }
    if (action === 'deck-suits') {
      instructions.showAt(1);
      showPanel('instructions', 'deck');
      return;
    }
    if (action === 'deck-ranks') {
      showPanel('deck-ranks', 'deck');
      return;
    }
    if (action === 'deck-courts') {
      showPanel('deck-courts', 'deck');
      return;
    }
    if (action === 'deck-catalog') {
      showPanel('cards', 'deck');
      return;
    }
    if (action === 'lock-close') {
      closeLock();
      return;
    }
    if (action === 'lock-play') {
      closeLock();
      openGame('learn');
    }
    if (action === 'open-trainer') {
      openGame('learn');
    }
  });

  root.querySelectorAll<HTMLElement>('[data-pile-stack] .mag-app-deckpile__card').forEach((card) => {
    card.addEventListener('mouseenter', () => {
      if (!finePointer.matches) return;
      const stack = card.closest<HTMLElement>('[data-pile-stack]');
      if (!stack) return;
      const expanded = stack.querySelector<HTMLElement>('.mag-app-deckpile__card.is-expanded');
      if (!expanded || expanded === card) return;
      collapsePileCard(expanded);
    });
  });

  pileRig?.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const card = target.closest<HTMLButtonElement>('.mag-app-deckpile__card');
    if (!card || !pileRig.contains(card)) return;
    event.preventDefault();
    if (card.dataset.suitWorld) {
      bringSuitCardToFront(card);
      return;
    }
    if (card.classList.contains('is-expanded')) {
      if (card.dataset.door) activateDoor(card);
      else if (card.dataset.deckItem) activateDeckItem(card);
      return;
    }
    setPileExpanded(card);
  });

  window.addEventListener('magister:play-closed', () => {
    showHub();
  });

  window.addEventListener('magister:worlds-unlocked', () => {
    paintLocks();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (langMenu && !langMenu.hidden) {
        event.preventDefault();
        closeLangMenu();
        return;
      }
      if (pileWrap?.classList.contains('is-suits-submenu') && hub && !hub.hidden) {
        event.preventDefault();
        exitSuitsSubmenu();
        return;
      }
      if (pileWrap?.classList.contains('is-deck-submenu') && hub && !hub.hidden) {
        event.preventDefault();
        exitDeckSubmenu();
        return;
      }
      if (lockSheet && !lockSheet.hidden) {
        event.preventDefault();
        closeLock();
        return;
      }
      const openPanel = Object.values(panels).find((panel) => panel && !panel.hidden);
      if (openPanel && openPanel !== panels.play) {
        event.preventDefault();
        if (openPanel === panels.instructions) instructions.reset();
        showHub();
      }
      return;
    }

  });

  const bootAssets = (root.dataset.preload ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const prefetchAssets = (root.dataset.prefetch ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  const started = performance.now();
  void preload(bootAssets).then(async () => {
    const wait = Math.max(0, BOOT_MIN_MS - (performance.now() - started));
    if (wait > 0 && !reduceMotion) await new Promise((resolve) => window.setTimeout(resolve, wait));
    if (boot) {
      boot.classList.add('is-done');
      window.setTimeout(() => {
        boot.hidden = true;
      }, reduceMotion ? 0 : BOOT_FADE_MS);
    }
    if (hasAgeGate()) {
      showHub();
      openOnlineFromInviteLink();
    } else if (ageGate) {
      ageGate.hidden = false;
    }
    paintLocks();
    if (prefetchAssets.length) {
      const warmPanels = (): void => {
        void preload(prefetchAssets);
      };
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(warmPanels, { timeout: 4000 });
      } else {
        window.setTimeout(warmPanels, 200);
      }
    }
  });
}
