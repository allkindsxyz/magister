const AGE_COOKIE = 'magister_age_16';
const LEGACY_AGE_COOKIE = 'magister_age_14';
const AGE_MAX_AGE = 60 * 60 * 24 * 365 * 2;
const SUIT_STACK_ORDER = ['hearts', 'diamonds', 'clubs', 'spades'] as const;
import { mountInstructionCards } from './instruction-cards';
import { parseRoomFromLocation } from './online-table';

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, maxAge: number): void {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`;
}

function hasAgeGate(): boolean {
  return readCookie(AGE_COOKIE) === '1' || readCookie(LEGACY_AGE_COOKIE) === '1';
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

  const ageGate = root.querySelector<HTMLElement>('[data-app-age]');
  const ageBlocked = root.querySelector<HTMLElement>('[data-app-age-blocked]');
  const hub = root.querySelector<HTMLElement>('[data-app-hub]');
  const hubSurface = root.querySelector<HTMLElement>('[data-hub-surface]');
  const pileWrap = root.querySelector<HTMLElement>('[data-deckpile-wrap]');
  const pileRig = root.querySelector<HTMLElement>('[data-pile-rig]');
  const pileShell = root.querySelector<HTMLElement>('[data-deckpile-shell]');
  const chromeTop = root.querySelector<HTMLElement>('.mag-app-deckpile__top');
  const langMenu = root.querySelector<HTMLElement>('[data-lang-menu]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const mqDesktop = window.matchMedia('(hover: hover) and (pointer: fine), (min-width: 721px)');
  const mqPhone = window.matchMedia('(max-width: 720px)');
  const mqShortPhone = window.matchMedia('(max-width: 720px) and (max-height: 720px)');
  const STAGE_CENTER_MIN_SLACK = 24;

  let stageSyncFrame = 0;

  function readStageSlackThreshold(): number {
    if (!pileWrap) return STAGE_CENTER_MIN_SLACK;
    const raw = getComputedStyle(pileWrap).getPropertyValue('--hub-stage-slack').trim();
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? parsed : STAGE_CENTER_MIN_SLACK;
  }

  function syncDeckpileStage(): void {
    if (!pileWrap || !pileRig || hub?.hidden) return;

    const inLessonSubmenu =
      pileWrap.classList.contains('is-suits-submenu') ||
      pileWrap.classList.contains('is-ranks-submenu') ||
      pileWrap.classList.contains('is-courts-submenu') ||
      pileWrap.classList.contains('is-catalog-submenu');

    const forceTop = mqDesktop.matches || inLessonSubmenu;

    if (forceTop) {
      pileWrap.classList.add('is-stage-top');
      pileWrap.classList.remove('is-stage-centered');
      return;
    }

    if (!mqPhone.matches) {
      pileWrap.classList.add('is-stage-top');
      pileWrap.classList.remove('is-stage-centered');
      return;
    }

    const viewportH = window.visualViewport?.height ?? window.innerHeight;
    const topRect = chromeTop?.getBoundingClientRect();
    const stageTop = topRect?.bottom ?? 0;
    const stageBottom = viewportH;
    const available = Math.max(0, stageBottom - stageTop);
    const contentH = pileRig.getBoundingClientRect().height;
    const slack = available - contentH;
    const threshold = readStageSlackThreshold();

    if (slack >= threshold) {
      pileWrap.classList.add('is-stage-centered');
      pileWrap.classList.remove('is-stage-top');
    } else {
      pileWrap.classList.add('is-stage-top');
      pileWrap.classList.remove('is-stage-centered');
    }
  }

  function scheduleDeckpileStageSync(): void {
    if (stageSyncFrame) window.cancelAnimationFrame(stageSyncFrame);
    stageSyncFrame = window.requestAnimationFrame(() => {
      stageSyncFrame = 0;
      syncDeckpileStage();
    });
  }

  function bindDeckpileStageSync(): void {
    if (!pileWrap || !pileRig) return;
    syncDeckpileStage();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            scheduleDeckpileStageSync();
          })
        : null;

    resizeObserver?.observe(pileRig);
    if (chromeTop) resizeObserver?.observe(chromeTop);
    if (pileShell) resizeObserver?.observe(pileShell);

    window.addEventListener('resize', scheduleDeckpileStageSync, { passive: true });
    window.visualViewport?.addEventListener('resize', scheduleDeckpileStageSync, { passive: true });
    mqDesktop.addEventListener('change', scheduleDeckpileStageSync);
    mqPhone.addEventListener('change', scheduleDeckpileStageSync);
    mqShortPhone.addEventListener('change', scheduleDeckpileStageSync);
  }

  type PanelId = 'deck' | 'deck-ranks' | 'deck-courts' | 'cards' | 'learn' | 'play' | 'instructions' | 'online' | 'buy';

  const HUB_SURFACE_PANELS: readonly PanelId[] = ['deck', 'deck-ranks', 'deck-courts', 'online'];

  function syncHubSurface(): void {
    if (!hubSurface) return;
    const hubOpen = Boolean(hub && !hub.hidden);
    const themedPanelOpen = HUB_SURFACE_PANELS.some((id) => {
      const panel = panels[id];
      return Boolean(panel && !panel.hidden);
    });
    hubSurface.hidden = !(hubOpen || themedPanelOpen);
    hubSurface.setAttribute('aria-hidden', hubSurface.hidden ? 'true' : 'false');
  }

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
  let deckSubmenuPending: false | 'deck' | 'suits' | 'ranks' | 'courts' | 'catalog' = false;

  const instructions = mountInstructionCards(root.querySelector<HTMLElement>('[data-instruction-root]'));

  document.documentElement.classList.add('mag-app-active');
  document.body.classList.add('mag-app-body');

  function resetPile(): void {
    const suitsStack = getSuitsStack();
    if (suitsStack) clearSuitReveal(suitsStack);
    root.querySelectorAll<HTMLElement>('[data-pile-stack] .mag-app-deckpile__card').forEach((card) => {
      collapsePileCard(card);
    });
  }

  function getSuitsStack(): HTMLElement | null {
    return root.querySelector<HTMLElement>('[data-pile-stack="suits"]');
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

  function resetSuitStackOrder(): void {
    commitSuitStackOrder([...SUIT_STACK_ORDER]);
  }

  function readPileIndex(card: HTMLElement): number {
    const raw = card.style.getPropertyValue('--pile-i').trim();
    const value = Number.parseInt(raw, 10);
    return Number.isFinite(value) ? value : 0;
  }

  function clearSuitReveal(stack: HTMLElement): void {
    stack.classList.remove('is-suit-reveal');
    stack.querySelectorAll<HTMLElement>('.mag-app-deckpile__card--suit').forEach((sibling) => {
      sibling.classList.remove('is-suit-pushed', 'is-suit-anchor');
    });
  }

  function toggleSuitCard(card: HTMLElement): void {
    const stack = card.closest<HTMLElement>('[data-pile-stack="suits"]');
    if (!stack) return;

    const pileI = readPileIndex(card);
    const bottomI = SUIT_STACK_ORDER.length - 1;

    if (pileI >= bottomI) {
      if (stack.classList.contains('is-suit-reveal')) clearSuitReveal(stack);
      return;
    }

    if (card.classList.contains('is-suit-anchor')) {
      clearSuitReveal(stack);
      return;
    }

    clearSuitReveal(stack);
    stack.classList.add('is-suit-reveal');
    card.classList.add('is-suit-anchor');
    stack.querySelectorAll<HTMLElement>('.mag-app-deckpile__card--suit').forEach((sibling) => {
      if (readPileIndex(sibling) > pileI) sibling.classList.add('is-suit-pushed');
    });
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

  function scrollPileScreenTop(instant?: boolean): void {
    const behavior = instant || reduceMotion ? 'auto' : 'auto';
    window.scrollTo({ top: 0, left: 0, behavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    hub?.scrollTo({ top: 0, left: 0, behavior });
  }

  function enterDeckSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap) return;
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    closeLangMenu();
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.remove('is-suits-submenu', 'is-ranks-submenu', 'is-courts-submenu', 'is-catalog-submenu');
    pileWrap.classList.add('is-deck-submenu');
    if (instant) flushDeckSubmenuMotion();
    scheduleDeckpileStageSync();
  }

  function enterRanksSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap) return;
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    closeLangMenu();
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    if (!pileWrap.classList.contains('is-deck-submenu')) {
      pileWrap.classList.add('is-deck-submenu');
    }
    pileWrap.classList.remove('is-suits-submenu', 'is-courts-submenu', 'is-catalog-submenu');
    pileWrap.classList.add('is-ranks-submenu');
    if (instant) flushDeckSubmenuMotion();
    window.dispatchEvent(new CustomEvent('magister:ranks-pile-enter'));
    scheduleDeckpileStageSync();
  }

  function enterCourtsSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap) return;
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    closeLangMenu();
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    if (!pileWrap.classList.contains('is-deck-submenu')) {
      pileWrap.classList.add('is-deck-submenu');
    }
    pileWrap.classList.remove('is-suits-submenu', 'is-ranks-submenu', 'is-catalog-submenu');
    pileWrap.classList.add('is-courts-submenu');
    if (instant) flushDeckSubmenuMotion();
    window.dispatchEvent(new CustomEvent('magister:courts-pile-enter'));
    scheduleDeckpileStageSync();
  }

  function enterCatalogSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap) return;
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    closeLangMenu();
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    if (!pileWrap.classList.contains('is-deck-submenu')) {
      pileWrap.classList.add('is-deck-submenu');
    }
    pileWrap.classList.remove('is-suits-submenu', 'is-ranks-submenu', 'is-courts-submenu');
    pileWrap.classList.add('is-catalog-submenu');
    if (instant) flushDeckSubmenuMotion();
    window.dispatchEvent(new CustomEvent('magister:catalog-pile-enter'));
    scheduleDeckpileStageSync();
  }

  function exitCatalogSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap?.classList.contains('is-catalog-submenu')) return;
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.remove('is-catalog-submenu');
    if (instant) flushDeckSubmenuMotion();
    window.dispatchEvent(new CustomEvent('magister:catalog-pile-exit'));
    scheduleDeckpileStageSync();
  }

  function exitCourtsSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap?.classList.contains('is-courts-submenu')) return;
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.remove('is-courts-submenu');
    if (instant) flushDeckSubmenuMotion();
    window.dispatchEvent(new CustomEvent('magister:courts-pile-exit'));
    scheduleDeckpileStageSync();
  }

  function exitRanksSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap?.classList.contains('is-ranks-submenu')) return;
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.remove('is-ranks-submenu');
    if (instant) flushDeckSubmenuMotion();
    window.dispatchEvent(new CustomEvent('magister:ranks-pile-exit'));
    scheduleDeckpileStageSync();
  }

  function enterSuitsSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap) return;
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    closeLangMenu();
    resetSuitStackOrder();
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    if (!pileWrap.classList.contains('is-deck-submenu')) {
      pileWrap.classList.add('is-deck-submenu');
    }
    pileWrap.classList.remove('is-ranks-submenu', 'is-courts-submenu', 'is-catalog-submenu');
    pileWrap.classList.add('is-suits-submenu');
    if (instant) flushDeckSubmenuMotion();
    scheduleDeckpileStageSync();
  }

  function exitSuitsSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap?.classList.contains('is-suits-submenu')) return;
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.remove('is-suits-submenu');
    if (instant) flushDeckSubmenuMotion();
    scheduleDeckpileStageSync();
  }

  function exitDeckSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap?.classList.contains('is-deck-submenu')) return;
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    deckSubmenuPending = false;
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.remove(
      'is-deck-submenu',
      'is-suits-submenu',
      'is-ranks-submenu',
      'is-courts-submenu',
      'is-catalog-submenu',
    );
    if (instant) flushDeckSubmenuMotion();
    scheduleDeckpileStageSync();
  }

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  function blurPileCard(card: HTMLElement): void {
    if (document.activeElement === card) card.blur();
  }

  function collapsePileCard(card: HTMLElement): void {
    card.classList.remove('is-expanded', 'is-tap-lift');
    card.setAttribute('aria-expanded', 'false');
    blurPileCard(card);
    scheduleDeckpileStageSync();
  }

  const PILE_TAP_LIFT_MS = 340;

  function runPileNavigate(card: HTMLElement, run: () => void): void {
    if (card.dataset.soon === '1' || card.dataset.hubStub === '1') return;
    if (reduceMotion) {
      run();
      return;
    }
    card.classList.add('is-tap-lift');
    window.setTimeout(() => {
      run();
    }, PILE_TAP_LIFT_MS);
  }

  function hidePanels(): void {
    Object.values(panels).forEach((panel) => {
      if (panel) panel.hidden = true;
    });
    syncHubSurface();
  }

  function ageModalOpen(): boolean {
    return Boolean(ageGate && !ageGate.hidden);
  }

  function showAgeGate(): void {
    hidePanels();
    if (hub) hub.hidden = true;
    if (ageBlocked) ageBlocked.hidden = true;
    if (ageGate) ageGate.hidden = false;
    syncHubSurface();
  }

  function showHub(): void {
    panelReturn = null;
    if (ageGate) ageGate.hidden = true;
    if (ageBlocked) ageBlocked.hidden = true;
    hidePanels();
    if (hub) hub.hidden = false;
    resetPile();
    const submenuPending = deckSubmenuPending;
    deckSubmenuPending = false;
    if (submenuPending === 'suits') {
      enterDeckSubmenu({ instant: true });
      enterSuitsSubmenu({ instant: true });
    } else if (submenuPending === 'ranks') {
      enterDeckSubmenu({ instant: true });
      enterRanksSubmenu({ instant: true });
    } else if (submenuPending === 'courts') {
      enterDeckSubmenu({ instant: true });
      enterCourtsSubmenu({ instant: true });
    } else if (submenuPending === 'catalog') {
      enterDeckSubmenu({ instant: true });
      enterCatalogSubmenu({ instant: true });
    } else if (submenuPending === 'deck') {
      enterDeckSubmenu({ instant: true });
    } else {
      exitDeckSubmenu({ instant: true });
    }
    scheduleDeckpileStageSync();
    syncHubSurface();
  }

  function showPanel(name: PanelId, returnTo?: PanelId | null): void {
    const panel = panels[name];
    if (!panel) return;
    if (returnTo !== undefined) panelReturn = returnTo;
    if (pileWrap?.classList.contains('is-ranks-submenu')) {
      deckSubmenuPending = 'ranks';
    } else if (pileWrap?.classList.contains('is-courts-submenu')) {
      deckSubmenuPending = 'courts';
    } else if (pileWrap?.classList.contains('is-catalog-submenu')) {
      deckSubmenuPending = 'catalog';
    } else if (pileWrap?.classList.contains('is-suits-submenu')) {
      deckSubmenuPending = 'suits';
    } else if (pileWrap?.classList.contains('is-deck-submenu')) {
      deckSubmenuPending = 'deck';
    }
    if (hub) hub.hidden = true;
    hidePanels();
    panel.hidden = false;
    panel.scrollIntoView({ block: 'start', behavior: 'auto' });
    syncHubSurface();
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
      enterRanksSubmenu();
      return;
    }
    if (item === 'courts') {
      enterCourtsSubmenu();
      return;
    }
    if (item === 'catalog') {
      enterCatalogSubmenu();
    }
  }

  function activateDoor(door: HTMLElement): void {
    const action = door.dataset.door;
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
      if (pileWrap?.classList.contains('is-ranks-submenu')) {
        exitRanksSubmenu();
      } else if (pileWrap?.classList.contains('is-courts-submenu')) {
        exitCourtsSubmenu();
      } else if (pileWrap?.classList.contains('is-catalog-submenu')) {
        exitCatalogSubmenu();
      } else if (pileWrap?.classList.contains('is-suits-submenu')) {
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
      deckSubmenuPending = 'courts';
      showHub();
      return;
    }
    if (action === 'deck-catalog') {
      deckSubmenuPending = 'catalog';
      showHub();
      return;
    }
    if (action === 'open-trainer') {
      openGame('learn');
    }
  });

  bindDeckpileStageSync();

  root.querySelectorAll<HTMLElement>('[data-pile-stack="suits"] .mag-app-deckpile__card').forEach((card) => {
    card.addEventListener('mouseenter', () => {
      if (!finePointer.matches) return;
      const stack = card.closest<HTMLElement>('[data-pile-stack]');
      if (!stack) return;
      const anchor = stack.querySelector<HTMLElement>('.mag-app-deckpile__card--suit.is-suit-anchor');
      if (!anchor || anchor === card) return;
      clearSuitReveal(stack);
    });
  });

  pileRig?.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const card = target.closest<HTMLButtonElement>('.mag-app-deckpile__card');
    if (!card || !pileRig.contains(card)) return;
    const stack = card.closest<HTMLElement>('[data-pile-stack]');
    if (stack?.dataset.pileStack === 'ranks' || stack?.dataset.pileStack === 'courts' || stack?.dataset.pileStack === 'catalog')
      return;
    event.preventDefault();
    if (card.dataset.suitWorld) {
      toggleSuitCard(card);
      return;
    }
    if (card.dataset.door) {
      if (card.dataset.hubStub === '1') return;
      runPileNavigate(card, () => activateDoor(card));
      return;
    }
    if (card.dataset.deckItem) {
      runPileNavigate(card, () => activateDeckItem(card));
    }
  });

  window.addEventListener('magister:play-closed', () => {
    showHub();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (ageModalOpen() || (ageBlocked && !ageBlocked.hidden)) {
        event.preventDefault();
        return;
      }
      if (langMenu && !langMenu.hidden) {
        event.preventDefault();
        closeLangMenu();
        return;
      }
      if (pileWrap?.classList.contains('is-ranks-submenu') && hub && !hub.hidden) {
        event.preventDefault();
        exitRanksSubmenu();
        return;
      }
      if (pileWrap?.classList.contains('is-courts-submenu') && hub && !hub.hidden) {
        event.preventDefault();
        exitCourtsSubmenu();
        return;
      }
      if (pileWrap?.classList.contains('is-catalog-submenu') && hub && !hub.hidden) {
        event.preventDefault();
        exitCatalogSubmenu();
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

  if (hasAgeGate()) {
    showHub();
    openOnlineFromInviteLink();
  } else {
    showAgeGate();
  }
  syncHubSurface();

  void preload(bootAssets);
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
}
