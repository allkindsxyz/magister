import type { CatalogPileCopy } from '../i18n/appCopy';

const SUIT_ORDER = ['hearts', 'diamonds', 'clubs', 'spades'] as const;
const SUIT_SEQUENCE = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
const WILDCARD_SUIT = '*';

const suitRank = Object.fromEntries(SUIT_ORDER.map((suit, i) => [suit, i])) as Record<string, number>;
const sequenceRank = Object.fromEntries(SUIT_SEQUENCE.map((rank, i) => [rank, i])) as Record<string, number>;

type NavCard = {
  id: string;
  value: string;
  suit: string;
  symbol: string;
  image: string;
  title: string;
  summary: string;
  description: string;
  back: boolean;
  joker: boolean;
};

function summaryLine(card: NavCard): string {
  const text = card.summary.trim();
  const sentence = text.split(/(?<=[.!?。])\s/)[0] ?? text;
  return sentence.length > 180 ? `${sentence.slice(0, 177).trimEnd()}…` : sentence;
}

function parseJson<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function bindCatalogLoupe(stage: HTMLElement): { hide: () => void; hadLoupeGesture: () => boolean; clearLoupeGesture: () => void } {
  const loupe = document.createElement('div');
  loupe.className = 'mag-app-ranks-loupe';
  loupe.hidden = true;
  document.body.append(loupe);
  const lensSize = (): number => (window.matchMedia('(max-width: 859px)').matches ? 222 : 264);
  let hold = 0;
  let active = false;
  let loupeGesture = false;
  let img: HTMLImageElement | null = null;
  let startX = 0;
  let startY = 0;
  let pointer = -1;

  const hide = (): void => {
    window.clearTimeout(hold);
    hold = 0;
    active = false;
    img = null;
    pointer = -1;
    loupe.hidden = true;
  };

  const place = (image: HTMLImageElement, x: number, y: number, lift: number): void => {
    const rect = image.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) return;
    const zoom = 2.5;
    const lens = lensSize();
    const localX = Math.min(Math.max(x - rect.left, 0), rect.width);
    const localY = Math.min(Math.max(y - rect.top, 0), rect.height);
    const src = image.currentSrc || image.src;
    const left = Math.min(Math.max(8, x - lens / 2), window.innerWidth - lens - 8);
    const top = Math.min(Math.max(8, y - lens / 2 - lift), window.innerHeight - lens - 8);
    loupe.hidden = false;
    loupe.style.width = `${lens}px`;
    loupe.style.height = `${lens}px`;
    loupe.style.left = `${left}px`;
    loupe.style.top = `${top}px`;
    loupe.style.backgroundImage = `url("${src.replace(/"/g, '%22')}")`;
    loupe.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
    loupe.style.backgroundPosition = `${lens / 2 - localX * zoom}px ${lens / 2 - localY * zoom}px`;
  };

  const cardImage = (target: EventTarget | null): HTMLImageElement | null => {
    if (!(target instanceof Element)) return null;
    const found = target.closest('[data-catalog-quiz-img]');
    return found instanceof HTMLImageElement ? found : null;
  };

  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || pointer >= 0) return;
    const found = cardImage(event.target);
    if (!found) {
      if (active) hide();
      return;
    }
    active = true;
    place(found, event.clientX, event.clientY, 0);
  });
  stage.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') hide();
  });

  stage.addEventListener(
    'touchstart',
    (event) => {
      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      const found = cardImage(event.target);
      if (!touch || !found) return;
      pointer = touch.identifier;
      startX = touch.clientX;
      startY = touch.clientY;
      img = found;
      loupeGesture = false;
      window.clearTimeout(hold);
      hold = window.setTimeout(() => {
        if (!img) return;
        active = true;
        loupeGesture = true;
        place(img, startX, startY, lensSize() * 0.65);
      }, 420);
    },
    { passive: true },
  );

  stage.addEventListener(
    'touchmove',
    (event) => {
      const touch = [...event.touches].find((item) => item.identifier === pointer);
      if (!touch) return;
      if (!active) {
        if (Math.hypot(touch.clientX - startX, touch.clientY - startY) > 8) {
          window.clearTimeout(hold);
          hold = 0;
          img = null;
          pointer = -1;
        }
        return;
      }
      event.preventDefault();
      if (img) place(img, touch.clientX, touch.clientY, lensSize() * 0.65);
    },
    { passive: false },
  );

  const endTouch = (event: TouchEvent): void => {
    if ([...event.changedTouches].some((item) => item.identifier === pointer)) hide();
  };
  stage.addEventListener('touchend', endTouch);
  stage.addEventListener('touchcancel', endTouch);

  stage.addEventListener('contextmenu', (event) => {
    if (event.target instanceof Element && event.target.closest('[data-catalog-quiz-img]')) {
      event.preventDefault();
    }
  });

  return {
    hide,
    hadLoupeGesture: () => loupeGesture,
    clearLoupeGesture: () => {
      loupeGesture = false;
    },
  };
}

function sortSuitSequence(cards: NavCard[]): NavCard[] {
  return [...cards].sort(
    (a, b) => (sequenceRank[a.value] ?? 99) - (sequenceRank[b.value] ?? 99) || a.id.localeCompare(b.id),
  );
}

function sortBySuitAndRank(cards: NavCard[]): NavCard[] {
  return [...cards].sort((a, b) => {
    const sa = suitRank[a.suit] ?? 9;
    const sb = suitRank[b.suit] ?? 9;
    if (sa !== sb) return sa - sb;
    return (sequenceRank[a.value] ?? 99) - (sequenceRank[b.value] ?? 99);
  });
}

function sortSpecial(cards: NavCard[]): NavCard[] {
  return [...cards].sort((a, b) => {
    if (a.back !== b.back) return a.back ? -1 : 1;
    return a.id.localeCompare(b.id);
  });
}

export function mountCatalogPile(): void {
  const stack = document.querySelector<HTMLElement>('[data-pile-stack="catalog"]');
  if (!stack) return;

  const copy = parseJson<CatalogPileCopy>(
    document.getElementById('magister-catalog-pile-copy')?.textContent ?? undefined,
  );
  const pool =
    parseJson<NavCard[]>(document.getElementById('magister-catalog-card-pool')?.textContent ?? undefined) ?? [];
  if (!copy || pool.length === 0) return;

  const deckWrap = stack.querySelector<HTMLElement>('[data-catalog-deck-wrap]');
  const stage = stack.querySelector<HTMLElement>('.mag-app-ranks-lesson__stage');
  const cardShell = stack.querySelector<HTMLElement>('[data-catalog-card]');
  const quizImg = stack.querySelector<HTMLImageElement>('[data-catalog-quiz-img]');
  const kicker = stack.querySelector<HTMLElement>('[data-catalog-kicker]');
  const rankEl = stack.querySelector<HTMLElement>('[data-catalog-rank]');
  const symbolEl = stack.querySelector<HTMLElement>('[data-catalog-symbol]');
  const cardTitle = stack.querySelector<HTMLElement>('[data-catalog-card-title]');
  const ledeEl = stack.querySelector<HTMLElement>('[data-catalog-lede]');
  const summaryEl = stack.querySelector<HTMLElement>('[data-catalog-summary]');
  const storyBtn = stack.querySelector<HTMLButtonElement>('[data-catalog-story]');
  const storyFull = stack.querySelector<HTMLElement>('[data-catalog-story-full]');
  const emptyEl = stack.querySelector<HTMLElement>('[data-catalog-empty]');
  const suitDial = stack.querySelector<HTMLElement>('[data-catalog-suit-dial]');
  const rankBlock = stack.querySelector<HTMLElement>('[data-catalog-rank-block]');
  const rankButtons = Array.from(stack.querySelectorAll<HTMLButtonElement>('[data-catalog-rank-dial] [data-filter-rank]'));
  const carouselRoot = stack.querySelector<HTMLElement>('[data-catalog-carousel]');
  const carouselTrack = stack.querySelector<HTMLElement>('[data-catalog-carousel-track]');
  const zoomRoot = document.querySelector<HTMLElement>('[data-ranks-zoom]');
  const zoomImg = document.querySelector<HTMLImageElement>('[data-ranks-zoom-img]');
  const zoomToggle = document.querySelector<HTMLButtonElement>('[data-ranks-zoom-toggle]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const LIFT_BEFORE_ZOOM_MS = 200;
  const cardBackSrc = '/media/card-back.jpg';

  if (
    !deckWrap ||
    !stage ||
    !cardShell ||
    !quizImg ||
    !kicker ||
    !rankEl ||
    !symbolEl ||
    !cardTitle ||
    !ledeEl ||
    !summaryEl ||
    !storyBtn ||
    !storyFull ||
    !emptyEl ||
    !suitDial ||
    !rankBlock ||
    !carouselRoot ||
    !carouselTrack ||
    !zoomRoot ||
    !zoomImg ||
    !zoomToggle
  ) {
    return;
  }

  let filterSuit: string | null = null;
  let filterRank: string | null = null;
  let visible: NavCard[] = [];
  let currentIndex = 0;
  let zoomOpen = false;
  let loupeCtl: ReturnType<typeof bindCatalogLoupe> | null = null;
  let zoomLiftTimer = 0;
  /** Ignore the synthetic click that follows touch pointerup on the new overlay. */
  let zoomGuardUntil = 0;

  let carouselDragging = false;
  let carouselMoved = false;
  let carouselStartX = 0;
  let carouselStartScroll = 0;

  function buildVisible(): NavCard[] {
    if (filterSuit === WILDCARD_SUIT) {
      return sortSpecial(pool.filter((card) => card.joker || card.back));
    }
    if (filterSuit && filterRank) {
      const hit = pool.filter(
        (card) => !card.back && !card.joker && card.suit === filterSuit && card.value === filterRank,
      );
      return hit;
    }
    if (filterSuit) {
      return sortSuitSequence(pool.filter((card) => !card.back && !card.joker && card.suit === filterSuit));
    }
    if (filterRank) {
      return sortBySuitAndRank(pool.filter((card) => !card.back && !card.joker && card.value === filterRank));
    }
    return [];
  }

  function carouselMode(): boolean {
    if (filterSuit && filterRank) return false;
    return visible.length > 1;
  }

  function syncFilterMarks(): void {
    suitDial.querySelectorAll<HTMLButtonElement>('[data-filter-suit]').forEach((btn) => {
      const suit = btn.dataset.filterSuit ?? '';
      const active = filterSuit === suit;
      btn.classList.toggle('is-suit-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    rankButtons.forEach((btn) => {
      const rank = btn.dataset.filterRank ?? '';
      const active = filterRank === rank;
      btn.classList.toggle('is-suit-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.disabled = filterSuit === WILDCARD_SUIT;
    });
    rankBlock.classList.toggle('is-muted', filterSuit === WILDCARD_SUIT);
  }

  function scrollCarouselToActive(smooth: boolean): void {
    const active = carouselTrack.querySelector<HTMLElement>(`[data-catalog-carousel-id="${visible[currentIndex]?.id}"]`);
    if (!active) return;
    active.scrollIntoView({ behavior: smooth && !reduceMotion ? 'smooth' : 'auto', block: 'nearest', inline: 'center' });
  }

  function renderCarousel(): void {
    const show = carouselMode();
    carouselRoot.hidden = !show;
    if (!show) {
      carouselTrack.replaceChildren();
      return;
    }
    carouselTrack.replaceChildren();
    visible.forEach((card, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mag-app-catalog-carousel__item';
      btn.dataset.catalogCarouselId = card.id;
      btn.setAttribute('aria-label', card.title);
      if (index === currentIndex) btn.classList.add('is-active');
      const img = document.createElement('img');
      img.src = card.image;
      img.alt = '';
      img.decoding = 'async';
      img.draggable = false;
      btn.append(img);
      carouselTrack.append(btn);
    });
    scrollCarouselToActive(false);
    requestAnimationFrame(() => {
      const overflow = carouselTrack.scrollWidth > carouselTrack.clientWidth + 2;
      carouselTrack.classList.toggle('is-overflow', overflow);
    });
  }

  function applyFilters(): void {
    visible = buildVisible();
    currentIndex = 0;
    syncFilterMarks();
    showCurrentCard();
  }

  function clearCardLift(): void {
    window.clearTimeout(zoomLiftTimer);
    zoomLiftTimer = 0;
    cardShell.classList.remove('is-tap-lift');
  }

  function closeZoom(): void {
    if (!zoomOpen) return;
    zoomOpen = false;
    zoomGuardUntil = 0;
    zoomRoot.hidden = true;
    document.body.classList.remove('mag-app-ranks-zoom-open');
    clearCardLift();
    zoomImg.removeAttribute('src');
  }

  function revealZoom(): void {
    const card = visible[currentIndex];
    if (!card || zoomOpen) return;
    loupeCtl?.hide();
    zoomImg.src = card.image;
    zoomImg.alt = card.title;
    zoomOpen = true;
    zoomRoot.hidden = false;
    document.body.classList.add('mag-app-ranks-zoom-open');
    zoomGuardUntil = performance.now() + 450;
    clearCardLift();
  }

  function openZoom(): void {
    if (reduceMotion) {
      revealZoom();
      return;
    }
    cardShell.classList.add('is-tap-lift');
    window.clearTimeout(zoomLiftTimer);
    zoomLiftTimer = window.setTimeout(() => {
      revealZoom();
    }, LIFT_BEFORE_ZOOM_MS);
  }

  function wantsLiftBeforeZoom(pointerType: string): boolean {
    if (reduceMotion) return false;
    if (pointerType === 'touch' || pointerType === 'pen') return true;
    return pointerType === 'mouse' && finePointer.matches;
  }

  function activateZoom(pointerType: string): void {
    if (visible.length === 0) return;
    if (wantsLiftBeforeZoom(pointerType)) openZoom();
    else revealZoom();
  }

  function toggleZoom(): void {
    if (visible.length === 0) return;
    if (zoomOpen) {
      if (performance.now() < zoomGuardUntil) return;
      closeZoom();
      return;
    }
    revealZoom();
  }

  function resetStoryPanel(): void {
    storyFull.hidden = true;
    storyFull.replaceChildren();
    storyBtn.textContent = copy.read_story_inline;
    storyBtn.setAttribute('aria-expanded', 'false');
    storyBtn.setAttribute('aria-label', copy.read_story);
  }

  function fillStory(card: NavCard): boolean {
    storyFull.replaceChildren();
    for (const part of card.description.split(/\n+/)) {
      const text = part.trim();
      if (!text) continue;
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      storyFull.append(paragraph);
    }
    return storyFull.childElementCount > 0;
  }

  function toggleStory(): void {
    const card = visible[currentIndex];
    if (!card) return;
    if (!storyFull.hidden) {
      resetStoryPanel();
      return;
    }
    if (!fillStory(card)) return;
    storyFull.hidden = false;
    storyBtn.textContent = copy.fold_story;
    storyBtn.setAttribute('aria-expanded', 'true');
    storyBtn.setAttribute('aria-label', copy.fold_story);
  }

  function paintCardCopy(card: NavCard): void {
    if (card.joker) {
      kicker.dataset.suit = 'joker';
      rankEl.textContent = '*';
      symbolEl.textContent = '★';
    } else if (card.back) {
      kicker.removeAttribute('data-suit');
      rankEl.textContent = '*';
      symbolEl.textContent = '';
    } else {
      kicker.dataset.suit = card.suit;
      rankEl.textContent = card.value;
      symbolEl.textContent = card.symbol;
    }
    const title = card.title.trim();
    cardTitle.textContent = /[.!?。…]$/.test(title) ? title : `${title}.`;
    const brief = summaryLine(card);
    summaryEl.textContent = brief;
    resetStoryPanel();
    const hasStory = card.description.trim().length > 0;
    storyBtn.hidden = !hasStory;
    ledeEl.hidden = brief.length === 0 && !hasStory;
  }

  function showCurrentCard(): void {
    closeZoom();
    resetStoryPanel();
    const awaiting = !filterSuit && !filterRank;
    stack.classList.toggle('is-awaiting-filter', awaiting);

    const card = visible[currentIndex];
    if (!card) {
      const hasFilter = Boolean(filterSuit || filterRank);
      emptyEl.hidden = !hasFilter;
      stage.hidden = false;
      carouselRoot.hidden = true;
      const copyBlock = stack.querySelector<HTMLElement>('[data-catalog-copy]');
      copyBlock?.setAttribute('hidden', '');
      quizImg.src = cardBackSrc;
      quizImg.alt = '';
      carouselTrack.replaceChildren();
      return;
    }

    emptyEl.hidden = true;
    stage.hidden = false;
    const copyBlock = stack.querySelector<HTMLElement>('[data-catalog-copy]');
    copyBlock?.removeAttribute('hidden');
    quizImg.src = card.image;
    quizImg.alt = card.title;
    paintCardCopy(card);
    renderCarousel();
    cardShell.classList.remove('is-card-exit', 'is-card-snap');
  }

  function setIndex(index: number): void {
    if (index < 0 || index >= visible.length) return;
    currentIndex = index;
    showCurrentCard();
    scrollCarouselToActive(true);
  }

  function onSuitPick(suit: string): void {
    const next = filterSuit === suit ? null : suit;
    filterSuit = next;
    if (filterSuit === WILDCARD_SUIT) filterRank = null;
    applyFilters();
  }

  function onRankPick(rank: string): void {
    if (filterSuit === WILDCARD_SUIT) return;
    filterRank = filterRank === rank ? null : rank;
    applyFilters();
  }

  applyFilters();
  loupeCtl = bindCatalogLoupe(stage);

  const cardTapTarget = (target: EventTarget | null): boolean => {
    return target instanceof Element && Boolean(target.closest('[data-catalog-quiz-img]'));
  };

  const onCardTap = (): void => {
    if (visible.length === 0) return;
    if (loupeCtl?.hadLoupeGesture()) {
      loupeCtl.clearLoupeGesture();
      return;
    }
    loupeCtl?.hide();
    clearCardLift();
    toggleZoom();
  };

  deckWrap.addEventListener(
    'pointerdown',
    (event) => {
      if (!cardTapTarget(event.target) || zoomOpen || visible.length === 0) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (!wantsLiftBeforeZoom(event.pointerType)) return;
      if (loupeCtl?.hadLoupeGesture()) return;
      cardShell.classList.add('is-tap-lift');
    },
    { passive: true },
  );

  deckWrap.addEventListener(
    'pointerup',
    (event) => {
      if (!cardTapTarget(event.target)) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      event.stopPropagation();
      onCardTap();
    },
    { passive: true },
  );

  deckWrap.addEventListener(
    'pointercancel',
    () => {
      if (!zoomOpen) clearCardLift();
    },
    { passive: true },
  );

  if (!('PointerEvent' in window)) {
    stage.addEventListener('click', (event) => {
      if (!cardTapTarget(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      onCardTap();
    });
  }

  storyBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleStory();
  });

  suitDial.addEventListener('click', (event) => {
    const pick = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-filter-suit]');
    if (!pick?.dataset.filterSuit) return;
    event.stopPropagation();
    onSuitPick(pick.dataset.filterSuit);
  });

  rankButtons.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      const rank = btn.dataset.filterRank;
      if (!rank) return;
      onRankPick(rank);
    });
  });

  carouselTrack.addEventListener('click', (event) => {
    const item = (event.target as Element | null)?.closest<HTMLButtonElement>('.mag-app-catalog-carousel__item');
    if (!item?.dataset.catalogCarouselId) return;
    if (carouselMoved) return;
    const index = visible.findIndex((card) => card.id === item.dataset.catalogCarouselId);
    if (index >= 0) setIndex(index);
  });

  carouselTrack.addEventListener('mousedown', (event) => {
    carouselDragging = true;
    carouselMoved = false;
    carouselStartX = event.clientX;
    carouselStartScroll = carouselTrack.scrollLeft;
    carouselTrack.classList.add('is-dragging');
    event.preventDefault();
  });

  window.addEventListener('mousemove', (event) => {
    if (!carouselDragging) return;
    const delta = event.clientX - carouselStartX;
    carouselMoved ||= Math.abs(delta) > 5;
    carouselTrack.scrollLeft = carouselStartScroll - delta;
  });

  window.addEventListener('mouseup', () => {
    if (!carouselDragging) return;
    carouselDragging = false;
    carouselTrack.classList.remove('is-dragging');
  });

  zoomToggle.addEventListener('click', (event) => {
    event.preventDefault();
    toggleZoom();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && zoomOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeZoom();
    }
  });

  window.addEventListener('magister:catalog-pile-enter', () => {
    filterSuit = null;
    filterRank = null;
    applyFilters();
  });

  window.addEventListener('magister:catalog-pile-exit', () => {
    loupeCtl?.hide();
    closeZoom();
    clearCardLift();
    filterSuit = null;
    filterRank = null;
    applyFilters();
  });
}

export function resetCatalogPileUi(): void {
  window.dispatchEvent(new CustomEvent('magister:catalog-pile-exit'));
}