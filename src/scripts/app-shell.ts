const AGE_COOKIE = 'magister_age_14';
const AGE_MAX_AGE = 60 * 60 * 24 * 365 * 2;
const BOOT_MIN_MS = 480;
const BOOT_FADE_MS = 280;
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
  const pile = root.querySelector<HTMLElement>('[data-deckpile]');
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

  const instructions = mountInstructionCards(root.querySelector<HTMLElement>('[data-instruction-root]'));

  document.documentElement.classList.add('mag-app-active');
  document.body.classList.add('mag-app-body');

  function resetPile(): void {
    pile?.querySelectorAll<HTMLElement>('.mag-app-deckpile__card').forEach((card) => {
      collapsePileCard(card);
    });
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
    if (!pile) return;
    const prev = pile.querySelector<HTMLElement>('.mag-app-deckpile__card.is-expanded');
    if (prev && prev !== card) collapsePileCard(prev);
    pile.querySelectorAll<HTMLElement>('.mag-app-deckpile__card').forEach((el) => {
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
  }

  function showPanel(name: PanelId, returnTo?: PanelId | null): void {
    const panel = panels[name];
    if (!panel) return;
    if (returnTo !== undefined) panelReturn = returnTo;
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

  function activateDoor(door: HTMLElement): void {
    const action = door.dataset.door;
    const locked = door.classList.contains('is-locked') || door.getAttribute('aria-disabled') === 'true';
    if (locked && door.dataset.lockedUntil === 'worlds') {
      openLock();
      return;
    }
    if (action === 'deck') {
      if (panels.deck) {
        showPanel('deck', null);
      } else {
        instructions.show();
        showPanel('instructions');
      }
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
    if (action === 'back') {
      if (panels.instructions && !panels.instructions.hidden) instructions.reset();
      if (panels.online && !panels.online.hidden) {
        panels.online.dispatchEvent(new CustomEvent('magister:online-stop'));
      }
      if (panelReturn === 'deck') {
        const back = panelReturn;
        panelReturn = null;
        showPanel(back);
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

  pile?.querySelectorAll<HTMLElement>('.mag-app-deckpile__card').forEach((card) => {
    card.addEventListener('mouseenter', () => {
      if (!finePointer.matches || !pile) return;
      const expanded = pile.querySelector<HTMLElement>('.mag-app-deckpile__card.is-expanded');
      if (!expanded || expanded === card) return;
      collapsePileCard(expanded);
    });
  });

  pile?.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const card = target.closest<HTMLButtonElement>('.mag-app-deckpile__card');
    if (!card || !pile.contains(card)) return;
    event.preventDefault();
    if (card.classList.contains('is-expanded')) {
      activateDoor(card);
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
