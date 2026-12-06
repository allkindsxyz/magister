import type { CourtsPileCopy } from '../i18n/appCopy';
import { shuffle } from '../utils/shuffle';

const COURTS = ['A', 'J', 'Q', 'K'] as const;

type QuizCard = {
  id: string;
  value: string;
  suit: string;
  symbol: string;
  image: string;
  title: string;
  summary: string;
  description: string;
  label: string;
};

function summaryLine(card: QuizCard): string {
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

function bindCourtsLoupe(stage: HTMLElement): {
  hide: () => void;
  isActive: () => boolean;
  hadLoupeGesture: () => boolean;
  clearLoupeGesture: () => void;
} {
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
    const found = target.closest('[data-courts-quiz-img]');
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
    if (event.target instanceof Element && event.target.closest('[data-courts-quiz-img]')) {
      event.preventDefault();
    }
  });

  return {
    hide,
    isActive: () => active,
    hadLoupeGesture: () => loupeGesture,
    clearLoupeGesture: () => {
      loupeGesture = false;
    },
  };
}

export function mountCourtsPile(): void {
  const stack = document.querySelector<HTMLElement>('[data-pile-stack="courts"]');
  if (!stack) return;

  const copy = parseJson<CourtsPileCopy>(
    document.getElementById('magister-courts-pile-copy')?.textContent ?? undefined,
  );
  const pool =
    parseJson<QuizCard[]>(document.getElementById('magister-courts-quiz-pool')?.textContent ?? undefined) ??
    [];
  if (!copy || pool.length === 0) return;

  const deckWrap = stack.querySelector<HTMLElement>('[data-courts-deck-wrap]');
  const stage = stack.querySelector<HTMLElement>('.mag-app-ranks-lesson__stage');
  const cardShell = stack.querySelector<HTMLElement>('[data-courts-card]');
  const cardPeek = stack.querySelector<HTMLElement>('[data-courts-card-peek]');
  const quizImg = stack.querySelector<HTMLImageElement>('[data-courts-quiz-img]');
  const quizImgPeek = stack.querySelector<HTMLImageElement>('[data-courts-quiz-img-peek]');
  const suitDial = stack.querySelector<HTMLElement>('[data-courts-suit-dial]');
  const quizPanel = stack.querySelector<HTMLElement>('[data-courts-quiz-panel]');
  const dial = stack.querySelector<HTMLElement>('[data-courts-quiz-dial]');
  const reply = stack.querySelector<HTMLElement>('[data-courts-quiz-reply]');
  const replyLine = stack.querySelector<HTMLElement>('[data-courts-quiz-line]');
  const nextBtn = stack.querySelector<HTMLButtonElement>('[data-courts-quiz-next]');
  const kicker = stack.querySelector<HTMLElement>('[data-courts-kicker]');
  const rankEl = stack.querySelector<HTMLElement>('[data-courts-rank]');
  const symbolEl = stack.querySelector<HTMLElement>('[data-courts-symbol]');
  const cardTitle = stack.querySelector<HTMLElement>('[data-courts-card-title]');
  const cardCopyEl = stack.querySelector<HTMLElement>('[data-courts-card-copy]');
  const ledeEl = stack.querySelector<HTMLElement>('[data-courts-lede]');
  const summaryEl = stack.querySelector<HTMLElement>('[data-courts-summary]');
  const storyBtn = stack.querySelector<HTMLButtonElement>('[data-courts-story]');
  const storyFull = stack.querySelector<HTMLElement>('[data-courts-story-full]');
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
    !cardPeek ||
    !quizImg ||
    !quizImgPeek ||
    !suitDial ||
    !quizPanel ||
    !dial ||
    !reply ||
    !replyLine ||
    !nextBtn ||
    !kicker ||
    !rankEl ||
    !symbolEl ||
    !cardTitle ||
    !cardCopyEl ||
    !ledeEl ||
    !summaryEl ||
    !storyBtn ||
    !storyFull ||
    !zoomRoot ||
    !zoomImg ||
    !zoomToggle
  ) {
    return;
  }

  let currentSuit: string | null = null;
  let quizQueue: QuizCard[] = [];
  let quizAt = 0;
  let awaitingNext = false;
  let zoomOpen = false;
  let seenAt = 0;
  let loupeCtl: ReturnType<typeof bindCourtsLoupe> | null = null;
  let pendingQueue: QuizCard[] | null = null;

  function cardsForSuit(suit: string): QuizCard[] {
    return pool.filter((card) => card.suit === suit);
  }

  function hideCardPeek(): void {
    cardPeek.hidden = true;
    quizImgPeek.removeAttribute('src');
  }

  function showCardPeek(card: QuizCard): void {
    quizImgPeek.src = card.image;
    cardPeek.hidden = false;
  }

  function peekCardAfterCurrent(): QuizCard | undefined {
    if (quizAt + 1 < quizQueue.length) return quizQueue[quizAt + 1];
    const suitPool = currentSuit ? cardsForSuit(currentSuit) : [];
    if (!pendingQueue && suitPool.length) pendingQueue = shuffle([...suitPool]);
    return pendingQueue?.[0];
  }

  function pickLine(poolLines: string[], at: number): string {
    return poolLines[at % poolLines.length] ?? poolLines[0] ?? '';
  }

  function fillRankDial(): void {
    dial.replaceChildren();
    COURTS.forEach((value) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mag-app-ranks-lesson__pick';
      btn.dataset.rankValue = value;
      btn.textContent = copy.rank_labels[value];
      btn.setAttribute('aria-label', copy.rank_labels[value]);
      dial.append(btn);
    });
  }

  function syncSuitMarks(): void {
    suitDial.querySelectorAll<HTMLButtonElement>('[data-suit-id]').forEach((btn) => {
      const active = btn.dataset.suitId === currentSuit;
      btn.classList.toggle('is-suit-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function currentQuizCard(): QuizCard | undefined {
    return quizQueue[quizAt];
  }

  let zoomLiftTimer = 0;
  /** Ignore the synthetic click that follows touch pointerup on the new overlay. */
  let zoomGuardUntil = 0;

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
    const card = currentQuizCard();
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
    if (!currentSuit) return;
    if (wantsLiftBeforeZoom(pointerType)) openZoom();
    else revealZoom();
  }

  function toggleZoom(): void {
    if (!currentSuit) return;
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

  function fillStory(card: QuizCard): boolean {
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
    const card = currentQuizCard();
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

  function setCardCopyVisible(visible: boolean): void {
    cardCopyEl.classList.toggle('is-revealed', visible);
    cardCopyEl.setAttribute('aria-hidden', visible ? 'false' : 'true');
  }

  function paintCardCopy(card: QuizCard): void {
    kicker.dataset.suit = card.suit;
    rankEl.textContent = card.value;
    symbolEl.textContent = card.symbol;
    const title = card.title.trim();
    cardTitle.textContent = /[.!?。…]$/.test(title) ? title : `${title}.`;
    const brief = summaryLine(card);
    summaryEl.textContent = brief;
    resetStoryPanel();
    const hasStory = card.description.trim().length > 0;
    storyBtn.hidden = !hasStory;
    ledeEl.hidden = brief.length === 0 && !hasStory;
  }

  function clearDialMarks(): void {
    dial.querySelectorAll('button').forEach((btn) => {
      btn.disabled = false;
      btn.classList.remove('is-hit', 'is-miss', 'is-nay');
    });
  }

  function showAwaitingSuit(): void {
    currentSuit = null;
    quizQueue = [];
    quizAt = 0;
    pendingQueue = null;
    awaitingNext = false;
    closeZoom();
    stack.classList.remove('is-answered');
    reply.hidden = true;
    nextBtn.hidden = true;
    quizPanel.hidden = true;
    syncSuitMarks();
    clearDialMarks();
    quizImg.src = cardBackSrc;
    quizImg.alt = '';
    hideCardPeek();
    cardShell.classList.remove('is-card-exit', 'is-card-enter', 'is-card-snap');
    setCardCopyVisible(false);
    quizPanel.classList.remove('is-dismissed');
    stack.classList.add('is-awaiting-suit');
  }

  function showCard(): void {
    const card = currentQuizCard();
    if (!card) return;
    awaitingNext = false;
    closeZoom();
    stack.classList.remove('is-answered', 'is-awaiting-suit');
    reply.hidden = true;
    nextBtn.hidden = true;
    clearDialMarks();
    quizImg.src = card.image;
    quizImg.alt = '';
    paintCardCopy(card);
    setCardCopyVisible(false);
    quizPanel.hidden = false;
    quizPanel.classList.remove('is-dismissed');
    hideCardPeek();
    cardShell.classList.remove('is-card-exit', 'is-card-enter', 'is-card-snap');
  }

  function beginSuit(suit: string): void {
    const suitCards = cardsForSuit(suit);
    if (suitCards.length === 0) return;
    const switched = currentSuit !== null && currentSuit !== suit;
    if (currentSuit === suit && !awaitingNext && quizQueue.length > 0) return;
    currentSuit = suit;
    syncSuitMarks();
    pendingQueue = null;
    quizQueue = shuffle([...suitCards]);
    quizAt = 0;
    if (switched) seenAt = 0;
    showCard();
  }

  function resetQueue(): void {
    if (!currentSuit) {
      showAwaitingSuit();
      return;
    }
    quizQueue = pendingQueue ?? shuffle([...cardsForSuit(currentSuit)]);
    pendingQueue = null;
    quizAt = 0;
    showCard();
  }

  function pulseNay(btn: HTMLButtonElement): void {
    btn.classList.remove('is-nay');
    btn.classList.add('is-miss');
    if (!reduceMotion) {
      void btn.offsetWidth;
      btn.classList.add('is-nay');
    }
    window.setTimeout(() => {
      btn.classList.remove('is-nay', 'is-miss');
    }, reduceMotion ? 0 : 460);
  }

  function passPick(picked: string): void {
    const card = currentQuizCard();
    if (!card) return;
    awaitingNext = true;
    stack.classList.add('is-answered');
    dial.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
      btn.disabled = true;
      if (btn.dataset.rankValue === picked) btn.classList.add('is-hit');
      if (btn.dataset.rankValue === card.value && btn.dataset.rankValue !== picked) {
        btn.classList.add('is-hit');
      }
    });
    const line = pickLine(copy.correct, seenAt++);
    replyLine.textContent = `${card.label}. ${line}`;
    reply.hidden = true;
    nextBtn.hidden = false;
    quizPanel.classList.add('is-dismissed');
    quizImg.alt = card.title;
    setCardCopyVisible(true);
  }

  function onPick(value: string): void {
    if (awaitingNext || !currentSuit) return;
    const card = currentQuizCard();
    if (!card) return;
    const btn = dial.querySelector<HTMLButtonElement>(`[data-rank-value="${value}"]`);
    if (value === card.value) {
      passPick(value);
      return;
    }
    if (btn) pulseNay(btn);
  }

  function onNext(): void {
    if (!awaitingNext) return;
    const advance = (): void => {
      if (quizAt + 1 < quizQueue.length) {
        quizAt += 1;
        pendingQueue = null;
        showCard();
        return;
      }
      resetQueue();
    };
    if (reduceMotion) {
      advance();
      return;
    }
    const peek = peekCardAfterCurrent();
    if (peek) showCardPeek(peek);
    cardShell.classList.add('is-card-exit');
    const onEnd = (event: TransitionEvent): void => {
      if (event.propertyName !== 'transform') return;
      cardShell.removeEventListener('transitionend', onEnd);
      cardShell.classList.remove('is-card-exit');
      cardShell.classList.add('is-card-snap');
      advance();
      requestAnimationFrame(() => {
        cardShell.classList.remove('is-card-snap');
      });
    };
    cardShell.addEventListener('transitionend', onEnd);
  }

  function onSuitPick(suit: string): void {
    beginSuit(suit);
  }

  fillRankDial();
  showAwaitingSuit();

  loupeCtl = bindCourtsLoupe(stage);

  const cardTapTarget = (target: EventTarget | null): boolean => {
    return target instanceof Element && Boolean(target.closest('[data-courts-quiz-img]'));
  };

  const onCardTap = (): void => {
    if (!currentSuit) return;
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
      if (!currentSuit || !cardTapTarget(event.target) || zoomOpen) return;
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
    const pick = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-suit-id]');
    if (!pick?.dataset.suitId) return;
    event.stopPropagation();
    onSuitPick(pick.dataset.suitId);
  });

  dial.addEventListener('click', (event) => {
    const pick = (event.target as Element | null)?.closest<HTMLButtonElement>('[data-rank-value]');
    if (!pick?.dataset.rankValue) return;
    event.stopPropagation();
    onPick(pick.dataset.rankValue);
  });

  nextBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    onNext();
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

  window.addEventListener('magister:courts-pile-enter', () => {
    seenAt = 0;
    showAwaitingSuit();
  });

  window.addEventListener('magister:courts-pile-exit', () => {
    loupeCtl?.hide();
    closeZoom();
    clearCardLift();
    showAwaitingSuit();
  });
}

export function resetCourtsPileUi(): void {
  window.dispatchEvent(new CustomEvent('magister:courts-pile-exit'));
}