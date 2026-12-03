import type { RanksPileCopy } from '../i18n/appCopy';
import { shuffle } from '../utils/shuffle';

const PIPS = ['2', '3', '4', '5', '6', '7', '8', '9', '10'];

type QuizCard = {
  id: string;
  value: string;
  image: string;
  title: string;
  label: string;
};

type ExampleCard = {
  image: string;
  label: string;
  caption?: string;
};

function parseJson<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function mountRanksPile(): void {
  const stack = document.querySelector<HTMLElement>('[data-pile-stack="ranks"]');
  if (!stack) return;

  const copy = parseJson<RanksPileCopy>(
    document.getElementById('magister-ranks-pile-copy')?.textContent ?? undefined,
  );
  const examples =
    parseJson<ExampleCard[]>(
      document.getElementById('magister-ranks-instr-examples')?.textContent ?? undefined,
    ) ?? [];
  const pool =
    parseJson<QuizCard[]>(document.getElementById('magister-ranks-quiz-pool')?.textContent ?? undefined) ??
    [];
  if (!copy || pool.length === 0) return;

  const quizBtn = stack.querySelector<HTMLButtonElement>('[data-ranks-quiz]');
  const flipRoot = stack.querySelector<HTMLElement>('.mag-app-ranks-quiz__flip');
  const quizImg = stack.querySelector<HTMLImageElement>('[data-ranks-quiz-img]');
  const prompt = stack.querySelector<HTMLElement>('[data-ranks-quiz-prompt]');
  const dial = stack.querySelector<HTMLElement>('[data-ranks-quiz-dial]');
  const reply = stack.querySelector<HTMLElement>('[data-ranks-quiz-reply]');
  const replyLine = stack.querySelector<HTMLElement>('[data-ranks-quiz-line]');
  const nextBtn = stack.querySelector<HTMLButtonElement>('[data-ranks-quiz-next]');
  const instrImg = stack.querySelector<HTMLImageElement>('[data-ranks-instr-img]');
  const instrCaption = stack.querySelector<HTMLElement>('[data-ranks-instr-caption]');
  if (!quizBtn || !flipRoot || !quizImg || !dial || !reply || !replyLine || !nextBtn || !prompt) return;

  let quizQueue = shuffle([...pool]);
  let quizAt = 0;
  let locked = false;
  let flipped = false;
  let seenAt = 0;
  let missedAt = 0;
  let exampleAt = 0;
  let exampleTimer = 0;

  function pickLine(poolLines: string[], at: number): string {
    return poolLines[at % poolLines.length] ?? poolLines[0] ?? '';
  }

  function fillDial(): void {
    dial.replaceChildren();
    PIPS.forEach((value) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mag-app-ranks-quiz__pick';
      btn.dataset.rankValue = value;
      btn.textContent = value;
      dial.append(btn);
    });
  }

  function currentQuizCard(): QuizCard | undefined {
    return quizQueue[quizAt];
  }

  function paintQuiz(): void {
    const card = currentQuizCard();
    if (!card) return;
    locked = false;
    flipped = false;
    quizBtn.classList.remove('is-flipped', 'is-answered');
    quizBtn.setAttribute('aria-expanded', 'false');
    flipRoot.classList.remove('is-flipped');
    prompt.hidden = true;
    dial.hidden = true;
    reply.hidden = true;
    nextBtn.hidden = true;
    quizImg.src = '/media/card-back.jpg';
    quizImg.alt = '';
    dial.querySelectorAll('button').forEach((btn) => {
      btn.disabled = false;
      btn.classList.remove('is-hit', 'is-miss');
    });
  }

  function resetQueue(): void {
    quizQueue = shuffle([...pool]);
    quizAt = 0;
    paintQuiz();
  }

  function revealQuiz(): void {
    if (locked || flipped) return;
    const card = currentQuizCard();
    if (!card) return;
    flipped = true;
    flipRoot.classList.add('is-flipped');
    quizBtn.classList.add('is-flipped');
    quizBtn.setAttribute('aria-expanded', 'true');
    quizImg.src = card.image;
    quizImg.alt = card.title;
    prompt.hidden = false;
    dial.hidden = false;
  }

  function lockDial(picked: string, ok: boolean): void {
    dial.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
      btn.disabled = true;
      if (btn.dataset.rankValue === picked) {
        btn.classList.add(ok ? 'is-hit' : 'is-miss');
      }
    });
  }

  function settle(ok: boolean, picked: string): void {
    const card = currentQuizCard();
    if (!card) return;
    locked = true;
    quizBtn.classList.add('is-answered');
    const line = ok ? pickLine(copy.correct, seenAt++) : pickLine(copy.wrong, missedAt++);
    replyLine.textContent = `${card.label}. ${line}`;
    reply.hidden = false;
    nextBtn.hidden = false;
    lockDial(picked, ok);
  }

  function onPick(value: string): void {
    if (locked || !flipped) return;
    const card = currentQuizCard();
    if (!card) return;
    settle(value === card.value, value);
  }

  function onNext(): void {
    if (!locked) return;
    if (quizAt + 1 < quizQueue.length) {
      quizAt += 1;
      paintQuiz();
      return;
    }
    resetQueue();
  }

  function tickExample(): void {
    if (examples.length === 0) return;
    exampleAt = (exampleAt + 1) % examples.length;
    const item = examples[exampleAt];
    if (!item) return;
    if (instrImg) {
      instrImg.src = item.image;
    }
    if (instrCaption) {
      instrCaption.textContent = item.caption ?? item.label;
    }
  }

  function startExampleRotation(): void {
    window.clearInterval(exampleTimer);
    if (examples.length < 2) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = reduceMotion ? 0 : 5200;
    if (delay === 0) return;
    exampleTimer = window.setInterval(tickExample, delay);
  }

  function stopExampleRotation(): void {
    window.clearInterval(exampleTimer);
    exampleTimer = 0;
  }

  fillDial();
  resetQueue();

  quizBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    if (!flipped) {
      revealQuiz();
      return;
    }
    if (locked && event.target === nextBtn) return;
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

  window.addEventListener('magister:ranks-pile-enter', () => {
    seenAt = 0;
    missedAt = 0;
    resetQueue();
    startExampleRotation();
  });

  window.addEventListener('magister:ranks-pile-exit', () => {
    stopExampleRotation();
    paintQuiz();
  });
}

export function resetRanksPileUi(): void {
  window.dispatchEvent(new CustomEvent('magister:ranks-pile-exit'));
}