const AGE_COOKIE = 'magister_age_16';
const LEGACY_AGE_COOKIE = 'magister_age_14';
const AGE_MAX_AGE = 60 * 60 * 24 * 365 * 2;
const SUIT_STACK_ORDER = ['hearts', 'diamonds', 'clubs', 'spades'] as const;
import { appCopy } from '../i18n/appCopy';
import type { Lang } from '../i18n/utils';
import { captureOnboardingSource, shouldOfferBoxOnboarding } from '../lib/appOnboarding';
import { trackEvent } from '../lib/analytics';
import { mountAppBoxIntro, type AppBoxIntro } from './app-box-intro';
import { mountAppOnboarding } from './app-onboarding';
import {
  backAppHistory,
  commitAppHistory,
  installAppHistory,
  isApplyingAppHistory,
  replaceAppHistory,
  type MagisterNavState,
  type PileRoute,
} from './app-history';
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
  captureOnboardingSource();
  const lang = (root.dataset.lang as Lang | undefined) ?? 'en';
  const copy = appCopy[lang] ?? appCopy.en;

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
  let stageSyncFrame = 0;

  function syncDeckpileStage(): void {
    if (!pileWrap || hub?.hidden) return;
    pileWrap.classList.add('is-stage-top');
    pileWrap.classList.remove('is-stage-centered');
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

  type PanelId =
    | 'deck'
    | 'deck-ranks'
    | 'deck-courts'
    | 'lore'
    | 'cards'
    | 'play'
    | 'instructions'
    | 'online'
    | 'buy';

  function syncHubSurface(): void {
    if (!hubSurface) return;
    const hideForAge = ageModalOpen() || Boolean(ageBlocked && !ageBlocked.hidden);
    const hideForIntro = root.classList.contains('is-box-intro');
    hubSurface.hidden = hideForAge || hideForIntro;
    hubSurface.setAttribute('aria-hidden', hubSurface.hidden ? 'true' : 'false');
  }

  const panels: Record<PanelId, HTMLElement | null> = {
    deck: root.querySelector<HTMLElement>('[data-panel="deck"]'),
    'deck-ranks': root.querySelector<HTMLElement>('[data-panel="deck-ranks"]'),
    'deck-courts': root.querySelector<HTMLElement>('[data-panel="deck-courts"]'),
    lore: root.querySelector<HTMLElement>('[data-panel="lore"]'),
    cards: root.querySelector<HTMLElement>('[data-panel="cards"]'),
    play: root.querySelector<HTMLElement>('[data-panel="play"]'),
    instructions: root.querySelector<HTMLElement>('[data-panel="instructions"]'),
    online: root.querySelector<HTMLElement>('[data-panel="online"]'),
    buy: root.querySelector<HTMLElement>('[data-panel="buy"]'),
  };

  /** Where Back returns: a panel id, or the learn pile submenu. */
  type PanelReturn = PanelId | 'learn' | null;
  let panelReturn: PanelReturn = null;
  let deckSubmenuPending:
    | false
    | 'deck'
    | 'learn'
    | 'learn-timed'
    | 'learn-classic'
    | 'play'
    | 'suits'
    | 'ranks'
    | 'courts'
    | 'catalog' = false;

  const instructions = mountInstructionCards(root.querySelector<HTMLElement>('[data-instruction-root]'));

  let boxIntro: AppBoxIntro;
  let touchAppHistory: () => void;

  function hideInstructionsPanel(): void {
    if (panels.instructions && !panels.instructions.hidden) {
      instructions.reset();
      panels.instructions.hidden = true;
    }
  }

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
    if (!pileWrap) return;
    if (reduceMotion) {
      pileWrap.classList.remove('is-deck-submenu--instant');
      return;
    }
    pileWrap.classList.add('is-deck-submenu--instant');
    requestAnimationFrame(() => {
      pileWrap?.classList.remove('is-deck-submenu--instant');
    });
  }

  const DECKPILE_SUBMENU_CLASSES = [
    'is-deck-submenu',
    'is-deck-submenu--instant',
    'is-learn-submenu',
    'is-play-submenu',
    'is-play-fate-submenu',
    'is-play-fate-exit',
    'is-play-fate-exit-prep',
    'is-learn-rules-submenu',
    'is-learn-rules-exit',
    'is-learn-rules-exit-prep',
    'is-learn-timed-submenu',
    'is-learn-timed-exit',
    'is-learn-timed-exit-prep',
    'is-learn-classic-submenu',
    'is-learn-classic-exit',
    'is-learn-classic-exit-prep',
    'is-suits-submenu',
    'is-ranks-submenu',
    'is-courts-submenu',
    'is-catalog-submenu',
  ] as const;

  function clearDeckpileNavClasses(): void {
    if (!pileWrap) return;
    pileWrap.classList.remove(...DECKPILE_SUBMENU_CLASSES);
  }

  /** Legacy full-screen deck menu panel; hub pile is the live entry UI. */
  function hideLegacyDeckPanel(): void {
    if (panels.deck) panels.deck.hidden = true;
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
    pileWrap.classList.remove(
      'is-learn-submenu',
      'is-play-submenu',
      'is-play-fate-submenu',
      'is-play-fate-exit',
      'is-play-fate-exit-prep',
      'is-learn-rules-submenu',
      'is-learn-rules-exit',
      'is-learn-rules-exit-prep',
      'is-learn-timed-submenu',
      'is-learn-timed-exit',
      'is-learn-timed-exit-prep',
      'is-learn-classic-submenu',
      'is-learn-classic-exit',
      'is-learn-classic-exit-prep',
      'is-suits-submenu',
      'is-ranks-submenu',
      'is-courts-submenu',
      'is-catalog-submenu',
    );
    pileWrap.classList.add('is-deck-submenu');
    if (instant) flushDeckSubmenuMotion();
    scheduleDeckpileStageSync();
    hideLegacyDeckPanel();
    touchAppHistory();
  }

  function enterLearnSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap) return;
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    closeLangMenu();
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.remove(
      'is-play-submenu',
      'is-play-fate-submenu',
      'is-play-fate-exit',
      'is-play-fate-exit-prep',
      'is-learn-rules-submenu',
      'is-learn-rules-exit',
      'is-learn-rules-exit-prep',
      'is-learn-timed-submenu',
      'is-learn-timed-exit',
      'is-learn-timed-exit-prep',
      'is-learn-classic-submenu',
      'is-learn-classic-exit',
      'is-learn-classic-exit-prep',
      'is-suits-submenu',
      'is-ranks-submenu',
      'is-courts-submenu',
      'is-catalog-submenu',
    );
    pileWrap.classList.add('is-deck-submenu', 'is-learn-submenu');
    if (instant) flushDeckSubmenuMotion();
    scheduleDeckpileStageSync();
  }

  function enterLearnRulesSubmenu(options?: { instant?: boolean }): void {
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
    if (!pileWrap.classList.contains('is-learn-submenu')) {
      pileWrap.classList.add('is-learn-submenu');
    }
    pileWrap.classList.remove(
      'is-learn-rules-exit',
      'is-learn-rules-exit-prep',
      'is-learn-timed-submenu',
      'is-learn-timed-exit',
      'is-learn-timed-exit-prep',
      'is-learn-classic-submenu',
      'is-learn-classic-exit',
      'is-learn-classic-exit-prep',
      'is-suits-submenu',
      'is-ranks-submenu',
      'is-courts-submenu',
      'is-catalog-submenu',
    );
    pileWrap.classList.add('is-learn-rules-submenu');
    if (instant) flushDeckSubmenuMotion();
    scheduleDeckpileStageSync();
  }

  function enterLearnTimedSubmenu(options?: { instant?: boolean }): void {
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
    if (!pileWrap.classList.contains('is-learn-submenu')) {
      pileWrap.classList.add('is-learn-submenu');
    }
    pileWrap.classList.remove(
      'is-learn-rules-submenu',
      'is-learn-rules-exit',
      'is-learn-rules-exit-prep',
      'is-learn-timed-exit',
      'is-learn-timed-exit-prep',
      'is-learn-classic-submenu',
      'is-learn-classic-exit',
      'is-learn-classic-exit-prep',
      'is-suits-submenu',
      'is-ranks-submenu',
      'is-courts-submenu',
      'is-catalog-submenu',
    );
    pileWrap.classList.add('is-learn-timed-submenu');
    if (instant) flushDeckSubmenuMotion();
    scheduleDeckpileStageSync();
    window.dispatchEvent(new CustomEvent('magister:fw-timed-warm'));
  }

  const PILE_SLIDE_MS = 680;

  function exitLearnRulesSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap?.classList.contains('is-learn-rules-submenu')) return;
    if (pileWrap.classList.contains('is-learn-rules-exit') || pileWrap.classList.contains('is-learn-rules-exit-prep')) {
      return;
    }
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    resetPile();
    if (instant) {
      pileWrap.classList.remove(
        'is-learn-rules-submenu',
        'is-learn-rules-exit',
        'is-learn-rules-exit-prep',
      );
      pileWrap.classList.add('is-deck-submenu--instant');
      flushDeckSubmenuMotion();
      scheduleDeckpileStageSync();
      return;
    }
    // Paint learn off-screen left first, then slide rules right / learn in.
    pileWrap.classList.add('is-learn-rules-exit-prep');
    scheduleDeckpileStageSync();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!pileWrap?.classList.contains('is-learn-rules-exit-prep')) return;
        pileWrap.classList.add('is-learn-rules-exit');
        scheduleDeckpileStageSync();
        window.setTimeout(() => {
          if (!pileWrap) return;
          pileWrap.classList.remove(
            'is-learn-rules-submenu',
            'is-learn-rules-exit',
            'is-learn-rules-exit-prep',
          );
          scheduleDeckpileStageSync();
        }, PILE_SLIDE_MS);
      });
    });
  }

  function exitLearnTimedSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap?.classList.contains('is-learn-timed-submenu')) return;
    if (pileWrap.classList.contains('is-learn-timed-exit') || pileWrap.classList.contains('is-learn-timed-exit-prep')) {
      return;
    }
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    resetPile();
    if (instant) {
      pileWrap.classList.remove(
        'is-learn-timed-submenu',
        'is-learn-timed-exit',
        'is-learn-timed-exit-prep',
      );
      pileWrap.classList.add('is-deck-submenu--instant');
      flushDeckSubmenuMotion();
      scheduleDeckpileStageSync();
      return;
    }
    pileWrap.classList.add('is-learn-timed-exit-prep');
    scheduleDeckpileStageSync();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!pileWrap?.classList.contains('is-learn-timed-exit-prep')) return;
        pileWrap.classList.add('is-learn-timed-exit');
        scheduleDeckpileStageSync();
        window.setTimeout(() => {
          if (!pileWrap) return;
          pileWrap.classList.remove(
            'is-learn-timed-submenu',
            'is-learn-timed-exit',
            'is-learn-timed-exit-prep',
          );
          scheduleDeckpileStageSync();
        }, PILE_SLIDE_MS);
      });
    });
  }


  function enterLearnClassicSubmenu(options?: { instant?: boolean }): void {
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
    if (!pileWrap.classList.contains('is-learn-submenu')) {
      pileWrap.classList.add('is-learn-submenu');
    }
    pileWrap.classList.remove(
      'is-learn-rules-submenu',
      'is-learn-rules-exit',
      'is-learn-rules-exit-prep',
      'is-learn-timed-submenu',
      'is-learn-timed-exit',
      'is-learn-timed-exit-prep',
      'is-learn-classic-exit',
      'is-learn-classic-exit-prep',
      'is-suits-submenu',
      'is-ranks-submenu',
      'is-courts-submenu',
      'is-catalog-submenu',
    );
    pileWrap.classList.add('is-learn-classic-submenu');
    if (instant) flushDeckSubmenuMotion();
    scheduleDeckpileStageSync();
  }

  function exitLearnClassicSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap?.classList.contains('is-learn-classic-submenu')) return;
    if (pileWrap.classList.contains('is-learn-classic-exit') || pileWrap.classList.contains('is-learn-classic-exit-prep')) {
      return;
    }
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    resetPile();
    if (instant) {
      pileWrap.classList.remove(
        'is-learn-classic-submenu',
        'is-learn-classic-exit',
        'is-learn-classic-exit-prep',
      );
      pileWrap.classList.add('is-deck-submenu--instant');
      flushDeckSubmenuMotion();
      scheduleDeckpileStageSync();
      return;
    }
    pileWrap.classList.add('is-learn-classic-exit-prep');
    scheduleDeckpileStageSync();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!pileWrap?.classList.contains('is-learn-classic-exit-prep')) return;
        pileWrap.classList.add('is-learn-classic-exit');
        scheduleDeckpileStageSync();
        window.setTimeout(() => {
          if (!pileWrap) return;
          pileWrap.classList.remove(
            'is-learn-classic-submenu',
            'is-learn-classic-exit',
            'is-learn-classic-exit-prep',
          );
          scheduleDeckpileStageSync();
        }, PILE_SLIDE_MS);
      });
    });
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
    pileWrap.classList.remove(
      'is-learn-submenu',
      'is-play-submenu',
      'is-play-fate-submenu',
      'is-play-fate-exit',
      'is-play-fate-exit-prep',
      'is-suits-submenu',
      'is-courts-submenu',
      'is-catalog-submenu',
    );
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
    pileWrap.classList.remove(
      'is-learn-submenu',
      'is-play-submenu',
      'is-play-fate-submenu',
      'is-play-fate-exit',
      'is-play-fate-exit-prep',
      'is-suits-submenu',
      'is-ranks-submenu',
      'is-catalog-submenu',
    );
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
    pileWrap.classList.remove(
      'is-learn-submenu',
      'is-play-submenu',
      'is-play-fate-submenu',
      'is-play-fate-exit',
      'is-play-fate-exit-prep',
      'is-suits-submenu',
      'is-ranks-submenu',
      'is-courts-submenu',
    );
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
    pileWrap.classList.remove(
      'is-learn-submenu',
      'is-play-submenu',
      'is-play-fate-submenu',
      'is-play-fate-exit',
      'is-play-fate-exit-prep',
      'is-learn-rules-submenu',
      'is-learn-rules-exit',
      'is-learn-rules-exit-prep',
      'is-learn-timed-submenu',
      'is-learn-timed-exit',
      'is-learn-timed-exit-prep',
      'is-learn-classic-submenu',
      'is-learn-classic-exit',
      'is-learn-classic-exit-prep',
      'is-ranks-submenu',
      'is-courts-submenu',
      'is-catalog-submenu',
    );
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
    if (!pileWrap) return;
    if (
      !pileWrap.classList.contains('is-deck-submenu') &&
      !pileWrap.classList.contains('is-deck-submenu--instant')
    ) {
      return;
    }
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    deckSubmenuPending = false;
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.remove(
      'is-deck-submenu',
      'is-learn-submenu',
      'is-play-submenu',
      'is-play-fate-submenu',
      'is-play-fate-exit',
      'is-play-fate-exit-prep',
      'is-learn-rules-submenu',
      'is-learn-rules-exit',
      'is-learn-rules-exit-prep',
      'is-learn-timed-submenu',
      'is-learn-timed-exit',
      'is-learn-timed-exit-prep',
      'is-learn-classic-submenu',
      'is-learn-classic-exit',
      'is-learn-classic-exit-prep',
      'is-suits-submenu',
      'is-ranks-submenu',
      'is-courts-submenu',
      'is-catalog-submenu',
    );
    hideLegacyDeckPanel();
    pileWrap.classList.remove('is-deck-submenu--instant');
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
  let pileTouchLiftCard: HTMLElement | null = null;
  let pileTouchLiftAt = 0;

  function pileCardFromTarget(target: EventTarget | null): HTMLButtonElement | null {
    if (!(target instanceof Element)) return null;
    const card = target.closest<HTMLButtonElement>('.mag-app-deckpile__card');
    if (!card || !pileRig?.contains(card)) return null;
    const stackId = card.closest<HTMLElement>('[data-pile-stack]')?.dataset.pileStack;
    if (stackId === 'ranks' || stackId === 'courts' || stackId === 'catalog') return null;
    return card;
  }

  function beginPileTouchLift(card: HTMLElement): void {
    if (reduceMotion || card.dataset.soon === '1' || card.dataset.hubStub === '1') return;
    if (pileTouchLiftCard && pileTouchLiftCard !== card) {
      pileTouchLiftCard.classList.remove('is-tap-lift');
    }
    card.classList.add('is-tap-lift');
    pileTouchLiftCard = card;
    pileTouchLiftAt = performance.now();
  }

  function runPileNavigate(card: HTMLElement, run: () => void): void {
    if (card.dataset.soon === '1' || card.dataset.hubStub === '1') return;
    if (reduceMotion) {
      run();
      return;
    }
    if (!card.classList.contains('is-tap-lift')) {
      card.classList.add('is-tap-lift');
      pileTouchLiftAt = performance.now();
    } else if (pileTouchLiftAt === 0) {
      pileTouchLiftAt = performance.now();
    }
    const delay = Math.max(0, PILE_TAP_LIFT_MS - (performance.now() - pileTouchLiftAt));
    window.setTimeout(() => {
      pileTouchLiftCard = null;
      pileTouchLiftAt = 0;
      run();
    }, delay);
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

  function showHub(options?: { instant?: boolean }): void {
    const instantMotion = useInstantDeckMotion(options);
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
    } else if (submenuPending === 'learn-timed') {
      enterLearnSubmenu({ instant: true });
      enterLearnTimedSubmenu({ instant: true });
    } else if (submenuPending === 'learn-classic') {
      enterLearnSubmenu({ instant: true });
      enterLearnClassicSubmenu({ instant: true });
    } else if (submenuPending === 'play') {
      enterPlaySubmenu({ instant: true });
    } else if (submenuPending === 'learn') {
      enterLearnSubmenu({ instant: true });
    } else if (submenuPending === 'deck') {
      enterDeckSubmenu({ instant: true });
    } else if (pileWrap?.classList.contains('is-deck-submenu')) {
      exitDeckSubmenu({ instant: instantMotion });
    } else {
      clearDeckpileNavClasses();
      hideLegacyDeckPanel();
    }
    scheduleDeckpileStageSync();
    syncHubSurface();
    touchAppHistory();
  }

  function showPanel(name: PanelId, returnTo?: PanelReturn): void {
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
    } else if (pileWrap?.classList.contains('is-learn-timed-submenu')) {
      deckSubmenuPending = 'learn-timed';
    } else if (pileWrap?.classList.contains('is-learn-classic-submenu')) {
      deckSubmenuPending = 'learn-classic';
    } else if (pileWrap?.classList.contains('is-learn-rules-submenu')) {
      deckSubmenuPending = 'learn';
    } else if (pileWrap?.classList.contains('is-learn-submenu')) {
      deckSubmenuPending = 'learn';
    } else if (pileWrap?.classList.contains('is-play-fate-submenu')) {
      deckSubmenuPending = 'play';
    } else if (pileWrap?.classList.contains('is-play-submenu')) {
      deckSubmenuPending = 'play';
    } else if (pileWrap?.classList.contains('is-deck-submenu')) {
      deckSubmenuPending = 'deck';
    }
    if (hub) hub.hidden = true;
    hidePanels();
    panel.hidden = false;
    panel.scrollIntoView({ block: 'start', behavior: 'auto' });
    syncHubSurface();
    trackEvent('app_panel', { panel: name });
    touchAppHistory();
  }

  function leaveOpenPanel(): void {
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
    if (panelReturn === 'learn') {
      panelReturn = null;
      deckSubmenuPending = 'learn';
      showHub();
      return;
    }
    showHub();
  }

  function pendingToPile(pending: typeof deckSubmenuPending): PileRoute {
    switch (pending) {
      case 'deck':
        return 'deck';
      case 'suits':
        return 'deck/suits';
      case 'ranks':
        return 'deck/ranks';
      case 'courts':
        return 'deck/courts';
      case 'catalog':
        return 'deck/catalog';
      case 'learn':
        return 'learn';
      case 'learn-timed':
        return 'learn/timed';
      case 'learn-classic':
        return 'learn/classic';
      case 'play':
        return 'play';
      default:
        return 'hub';
    }
  }

  function pileToPending(pile: PileRoute): typeof deckSubmenuPending {
    switch (pile) {
      case 'deck':
        return 'deck';
      case 'deck/suits':
        return 'suits';
      case 'deck/ranks':
        return 'ranks';
      case 'deck/courts':
        return 'courts';
      case 'deck/catalog':
        return 'catalog';
      case 'learn':
        return 'learn';
      case 'learn/timed':
        return 'learn-timed';
      case 'learn/classic':
        return 'learn-classic';
      case 'play':
      case 'play/fate':
        return 'play';
      default:
        return false;
    }
  }

  function pileRouteFromClasses(): PileRoute {
    if (!pileWrap) return 'hub';
    if (pileWrap.classList.contains('is-ranks-submenu')) return 'deck/ranks';
    if (pileWrap.classList.contains('is-courts-submenu')) return 'deck/courts';
    if (pileWrap.classList.contains('is-catalog-submenu')) return 'deck/catalog';
    if (pileWrap.classList.contains('is-suits-submenu')) return 'deck/suits';
    if (pileWrap.classList.contains('is-learn-rules-submenu')) return 'learn/rules';
    if (pileWrap.classList.contains('is-learn-timed-submenu')) return 'learn/timed';
    if (pileWrap.classList.contains('is-learn-classic-submenu')) return 'learn/classic';
    if (pileWrap.classList.contains('is-play-fate-submenu')) return 'play/fate';
    if (pileWrap.classList.contains('is-play-submenu')) return 'play';
    if (pileWrap.classList.contains('is-learn-submenu')) return 'learn';
    if (pileWrap.classList.contains('is-deck-submenu')) return 'deck';
    return 'hub';
  }

  function readNavState(): MagisterNavState {
    const boxSlice = boxIntro.getNavSlice();
    if (boxSlice) {
      return {
        v: 1,
        pile: 'hub',
        panel: null,
        panelReturn: null,
        boxIntro: boxSlice,
      };
    }

    const openPanel = Object.entries(panels).find(([, panel]) => panel && !panel.hidden)?.[0] ?? null;
    const pile =
      hub && !hub.hidden ? pileRouteFromClasses() : pendingToPile(deckSubmenuPending);

    const playRoot = panels.play;
    const playScreen = playRoot?.dataset.playScreen?.trim() || undefined;
    const playTimedDoor = playRoot?.dataset.playTimedDoor === '1';

    const onlineRoot = panels.online;
    const onlineNav = onlineRoot?.dataset.onlineNav as MagisterNavState['online'] | undefined;
    const roomFromDom = onlineRoot?.dataset.onlineRoom?.trim() || parseRoomFromLocation();

    const state: MagisterNavState = {
      v: 1,
      pile,
      panel: openPanel,
      panelReturn: panelReturn,
    };
    if (openPanel === 'instructions') {
      state.instruct = instructions.getIndex();
    }
    if (openPanel === 'play' && playScreen) {
      state.playScreen = playScreen;
      if (playTimedDoor) state.playTimedDoor = true;
    }
    if (openPanel === 'online') {
      const phase: MagisterNavState['online'] =
        onlineNav ?? (roomFromDom ? 'room' : 'setup');
      state.online = phase;
      if (phase === 'room' || phase === 'invite') {
        const roomCode = onlineRoot?.dataset.onlineRoom?.trim() || roomFromDom || '';
        if (roomCode) state.room = roomCode;
      }
    }
    const onboard = onboarding.getNavSlice();
    if (onboard) state.onboard = onboard;
    return state;
  }

  function applyNavState(state: MagisterNavState): void {
    closeLangMenu();

    if (state.boxIntro?.step) {
      onboarding.applyNavSlice(undefined);
      hidePanels();
      hideInstructionsPanel();
      if (hub) hub.hidden = true;
      boxIntro.applyNavSlice(state.boxIntro);
      syncHubSurface();
      return;
    }
    if (boxIntro.active()) {
      boxIntro.applyNavSlice(undefined);
    }

  const openPanelId = Object.entries(panels).find(([, panel]) => panel && !panel.hidden)?.[0];

    if (openPanelId === 'play' && state.panel !== 'play') {
      window.dispatchEvent(new CustomEvent('magister:play-close', { detail: { silent: true } }));
    }
    if (openPanelId === 'online' && state.panel !== 'online') {
      panels.online?.dispatchEvent(new CustomEvent('magister:online-stop'));
    }
    if (panels.instructions && !panels.instructions.hidden && state.panel !== 'instructions') {
      instructions.reset();
    }

    panelReturn = (state.panelReturn as PanelReturn) ?? null;

    if (state.panel) {
      const name = state.panel as PanelId;
      deckSubmenuPending = pileToPending(state.pile);
      if (ageGate) ageGate.hidden = true;
      if (ageBlocked) ageBlocked.hidden = true;
      if (hub) hub.hidden = true;
      hidePanels();
      const panel = panels[name];
      if (panel) {
        panel.hidden = false;
        panel.scrollIntoView({ block: 'start', behavior: 'auto' });
      }
      if (name === 'instructions' && state.instruct !== undefined) {
        instructions.showAt(state.instruct, { silent: true });
      } else if (name === 'instructions') {
        instructions.showAt(0, { silent: true });
      }
      if (name === 'play') {
        if (state.playScreen) {
          window.dispatchEvent(
            new CustomEvent('magister:play-apply', {
              detail: { screen: state.playScreen, timedDoor: Boolean(state.playTimedDoor) },
            }),
          );
        } else {
          window.dispatchEvent(new CustomEvent('magister:open-play-menu'));
        }
      }
      if (name === 'online') {
        window.dispatchEvent(
          new CustomEvent('magister:online-apply-nav', {
            detail: { online: state.online ?? 'setup', room: state.room ?? null },
          }),
        );
        panels.online?.dispatchEvent(new CustomEvent('magister:online-warm'));
        panels.online?.dispatchEvent(new CustomEvent('magister:online-resume'));
      }
      trackEvent('app_panel', { panel: name });
    } else {
      deckSubmenuPending = pileToPending(state.pile);
      showHub({ instant: true });
    }
    if (state.onboard) onboarding.applyNavSlice(state.onboard);
    else if (!onboarding.active()) onboarding.applyNavSlice(undefined);
    syncHubSurface();
  }

  let appHistoryReady = false;

  touchAppHistory = (): void => {
    if (!appHistoryReady || isApplyingAppHistory()) return;
    queueMicrotask(() => commitAppHistory());
  };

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
    trackEvent('play_game', { game });
    showPanel('play');
    window.dispatchEvent(new CustomEvent('magister:open-game', { detail: { game } }));
  }

  function activateDeckItem(card: HTMLElement): void {
    const item = card.dataset.deckItem;
    if (item === 'suits') enterSuitsSubmenu();
    else if (item === 'ranks') enterRanksSubmenu();
    else if (item === 'courts') enterCourtsSubmenu();
    else if (item === 'catalog') enterCatalogSubmenu();
    else return;
    touchAppHistory();
  }

  function activateLearnItem(card: HTMLElement): void {
    const item = card.dataset.learnItem;
    if (!item) return;
    trackEvent('learn_card', { card: item });
    if (item === 'rules') enterLearnRulesSubmenu();
    else if (item === 'classic') enterLearnClassicSubmenu();
    else if (item === 'timed') enterLearnTimedSubmenu();
    else return;
    touchAppHistory();
  }


  function enterPlaySubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap) return;
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    closeLangMenu();
    resetPile();
    if (instant) {
      pileWrap.classList.add('is-deck-submenu--instant');
    }
    pileWrap.classList.remove(
      'is-learn-submenu',
      'is-learn-rules-submenu',
      'is-learn-rules-exit',
      'is-learn-rules-exit-prep',
      'is-learn-timed-submenu',
      'is-learn-timed-exit',
      'is-learn-timed-exit-prep',
      'is-learn-classic-submenu',
      'is-learn-classic-exit',
      'is-learn-classic-exit-prep',
      'is-play-fate-submenu',
      'is-play-fate-exit',
      'is-play-fate-exit-prep',
      'is-suits-submenu',
      'is-ranks-submenu',
      'is-courts-submenu',
      'is-catalog-submenu',
    );
    pileWrap.classList.add('is-deck-submenu', 'is-play-submenu');
    if (instant) flushDeckSubmenuMotion();
    scheduleDeckpileStageSync();
  }

  function enterPlayFateSubmenu(options?: { instant?: boolean }): void {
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
    if (!pileWrap.classList.contains('is-play-submenu')) {
      pileWrap.classList.add('is-play-submenu');
    }
    pileWrap.classList.remove(
      'is-play-fate-exit',
      'is-play-fate-exit-prep',
      'is-learn-submenu',
      'is-learn-rules-submenu',
      'is-learn-rules-exit',
      'is-learn-rules-exit-prep',
      'is-learn-timed-submenu',
      'is-learn-timed-exit',
      'is-learn-timed-exit-prep',
      'is-learn-classic-submenu',
      'is-learn-classic-exit',
      'is-learn-classic-exit-prep',
      'is-suits-submenu',
      'is-ranks-submenu',
      'is-courts-submenu',
      'is-catalog-submenu',
    );
    pileWrap.classList.add('is-play-fate-submenu');
    if (instant) flushDeckSubmenuMotion();
    scheduleDeckpileStageSync();
    window.dispatchEvent(new CustomEvent('magister:play-fate-enter'));
  }

  function exitPlayFateSubmenu(options?: { instant?: boolean }): void {
    if (!pileWrap?.classList.contains('is-play-fate-submenu')) return;
    if (pileWrap.classList.contains('is-play-fate-exit') || pileWrap.classList.contains('is-play-fate-exit-prep')) {
      return;
    }
    const instant = useInstantDeckMotion(options);
    scrollPileScreenTop(instant);
    resetPile();
    window.dispatchEvent(new CustomEvent('magister:play-fate-exit'));
    if (instant) {
      pileWrap.classList.remove(
        'is-play-fate-submenu',
        'is-play-fate-exit',
        'is-play-fate-exit-prep',
      );
      pileWrap.classList.add('is-deck-submenu--instant');
      flushDeckSubmenuMotion();
      scheduleDeckpileStageSync();
      return;
    }
    pileWrap.classList.add('is-play-fate-exit-prep');
    scheduleDeckpileStageSync();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!pileWrap?.classList.contains('is-play-fate-exit-prep')) return;
        pileWrap.classList.add('is-play-fate-exit');
        scheduleDeckpileStageSync();
        window.setTimeout(() => {
          if (!pileWrap) return;
          pileWrap.classList.remove(
            'is-play-fate-submenu',
            'is-play-fate-exit',
            'is-play-fate-exit-prep',
          );
          scheduleDeckpileStageSync();
        }, PILE_SLIDE_MS);
      });
    });
  }

  function activatePlayItem(card: HTMLElement): void {
    const item = card.dataset.playItem;
    if (!item) return;
    trackEvent('play_card', { card: item });
    if (item === 'fate') {
      enterPlayFateSubmenu();
      touchAppHistory();
      return;
    }
    if (item === 'ask') {
      openGame('oracle');
      return;
    }
    if (item === 'mysteries') {
      openGame('lore');
      return;
    }
    touchAppHistory();
  }

  function activateDoor(door: HTMLElement): void {
    const action = door.dataset.door;
    if (onboarding.active() && action !== 'deck') return;
    if (action) trackEvent('hub_door', { door: action });
    if (action === 'deck') {
      enterDeckSubmenu();
      onboarding.onDeckDoorOpened();
      return;
    }
    else if (action === 'learn') {
      enterLearnSubmenu();
    } else if (action === 'play') {
      enterPlaySubmenu();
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
    else if (action === 'lore') showPanel('lore');
    touchAppHistory();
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
    trackEvent('age_gate', { result: 'yes' });
    if (ageGate) ageGate.hidden = true;
    if (ageBlocked) ageBlocked.hidden = true;
    if (boxIntro.shouldOffer()) {
      boxIntro.open();
      syncHubSurface();
    } else {
      showHub();
      openOnlineFromInviteLink();
    }
  }

  function denyAge(): void {
    trackEvent('age_gate', { result: 'no' });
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
      if (boxIntro.active()) {
        backAppHistory();
        return;
      }
      if (onboarding.handleBack()) return;
      backAppHistory();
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

  pileRig?.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType === 'mouse') return;
      const card = pileCardFromTarget(event.target);
      if (!card) return;
      beginPileTouchLift(card);
    },
    { passive: true },
  );

  pileRig?.addEventListener(
    'pointercancel',
    () => {
      if (!pileTouchLiftCard) return;
      pileTouchLiftCard.classList.remove('is-tap-lift');
      pileTouchLiftCard = null;
      pileTouchLiftAt = 0;
    },
    { passive: true },
  );

  pileRig?.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const card = target.closest<HTMLButtonElement>('.mag-app-deckpile__card');
    if (!card || !pileRig.contains(card)) return;
    const stack = card.closest<HTMLElement>('[data-pile-stack]');
    if (stack?.dataset.pileStack === 'ranks') {
      onboarding.onRanksStackTapped();
      return;
    }
    if (stack?.dataset.pileStack === 'courts') {
      onboarding.onCourtsStackTapped();
      return;
    }
    if (stack?.dataset.pileStack === 'catalog') return;
    if (onboarding.active() && !onboarding.allowPileClick(card)) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    if (card.dataset.suitWorld) {
      toggleSuitCard(card);
      const suitId = card.dataset.suitWorld;
      if (suitId) onboarding.onSuitCardTapped(suitId);
      return;
    }
    if (card.dataset.door) {
      if (card.dataset.hubStub === '1') return;
      runPileNavigate(card, () => activateDoor(card));
      return;
    }
    if (card.dataset.deckItem) {
      runPileNavigate(card, () => activateDeckItem(card));
      return;
    }
    if (card.dataset.learnTimedPlay !== undefined) {
      runPileNavigate(card, () => {
        trackEvent('learn_card', { card: 'timed_play' });
        openGame('fw-timed');
      });
      return;
    }
    if (card.dataset.learnTimedRules !== undefined) {
      return;
    }
    if (card.dataset.learnItem) {
      runPileNavigate(card, () => activateLearnItem(card));
      return;
    }
    if (card.dataset.playItem) {
      runPileNavigate(card, () => activatePlayItem(card));
    }
  });

  window.addEventListener('magister:play-closed', () => {
    onboarding.onPlayClosed();
    showHub();
  });

  window.addEventListener('magister:open-play-fate', () => {
    if (hub?.hidden) showHub();
    enterPlayFateSubmenu();
    touchAppHistory();
  });

  window.addEventListener('magister:app-nav-commit', () => {
    touchAppHistory();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (ageModalOpen() || (ageBlocked && !ageBlocked.hidden)) {
      event.preventDefault();
      return;
    }
    if (langMenu && !langMenu.hidden) {
      event.preventDefault();
      closeLangMenu();
      return;
    }
    const nav = readNavState();
    const playPanelOpen = Boolean(panels.play && !panels.play.hidden);
    const playStageOpen = Boolean(
      playPanelOpen && panels.play?.querySelector<HTMLElement>('#play-stage:not([hidden])'),
    );
    if (playStageOpen) return;
    if (boxIntro.active()) {
      event.preventDefault();
      backAppHistory();
      return;
    }
    if (onboarding.handleBack()) {
      event.preventDefault();
      return;
    }
    if (nav.boxIntro) return;
    if (nav.pile === 'hub' && !nav.panel) return;
    event.preventDefault();
    backAppHistory();
  });

  const bootAssets = (root.dataset.preload ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const prefetchAssets = (root.dataset.prefetch ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  boxIntro = mountAppBoxIntro({
    root,
    reduceMotion,
    prepareUnderlay: () => {
      onboarding.applyNavSlice(undefined);
      hidePanels();
      hideInstructionsPanel();
      if (hub) hub.hidden = true;
      syncHubSurface();
    },
    showHub: () => {
      showHub();
      openOnlineFromInviteLink();
      syncHubSurface();
    },
    touchAppHistory,
    parseRoom: parseRoomFromLocation,
  });

  const onboarding = mountAppOnboarding({
    root,
    copy,
    hub,
    pileWrap,
    showHub,
    showPanel,
    enterDeckSubmenu,
    enterSuitsSubmenu,
    enterRanksSubmenu,
    enterCourtsSubmenu,
    enterLearnSubmenu,
    enterLearnTimedSubmenu,
    enterLearnRulesSubmenu,
    openGame,
    instructions,
    touchAppHistory,
    hideInstructionsPanel,
  });

  installAppHistory({ read: readNavState, apply: applyNavState });

  if (hasAgeGate()) {
    if (boxIntro.shouldOffer()) {
      boxIntro.open();
      syncHubSurface();
    } else {
      showHub();
      openOnlineFromInviteLink();
    }
    replaceAppHistory();
    appHistoryReady = true;
  } else {
    showAgeGate();
    replaceAppHistory();
    appHistoryReady = true;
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
