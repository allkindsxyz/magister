import {
  canPlayOnTop,
  chooseSuit,
  drawCard,
  firstFreeSeat,
  joinRoom,
  playCard,
  syncActiveTurnSeat,
  type RoomState,
} from './onlineGame';
import type { PlayCard, PlaySuit } from './onlineDeck';
import { BOT_TOKEN_PREFIX, BOT_TURN_DELAY_MS } from './onlineConstants';

/** Dev/testing: auto-fill empty seats with bots when the host creates a table. */
export const AUTO_FILL_BOTS = true;

const ALL_SUITS: PlaySuit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

export function isBotToken(token: string): boolean {
  return token.startsWith(BOT_TOKEN_PREFIX);
}

function botNames(lang: string): string[] {
  const map: Record<string, string[]> = {
    ru: ['Бот Алиса', 'Бот Борис', 'Бот Вика'],
    en: ['Bot Alice', 'Bot Bob', 'Bot Vera'],
    be: ['Бот Аліса', 'Бот Барыс', 'Бот Вікторыя'],
    zh: ['机器人甲', '机器人乙', '机器人丙'],
  };
  return map[lang] ?? map.en!;
}

function pickRandomSuit(): PlaySuit {
  return ALL_SUITS[Math.floor(Math.random() * ALL_SUITS.length)]!;
}

function suitCounts(hand: PlayCard[]): Record<PlaySuit, number> {
  const out: Record<PlaySuit, number> = { hearts: 0, diamonds: 0, clubs: 0, spades: 0 };
  for (const card of hand) {
    if (card.suit === 'joker') continue;
    out[card.suit] += 1;
  }
  return out;
}

/**
 * After a joker: declare a suit the bot still holds (so it can follow on a later turn).
 * Prefer the longest suit in hand; ties are broken at random (no opponent hand knowledge).
 */
export function pickSuitForBot(room: RoomState, seat: number): PlaySuit {
  const hand = room.hands[seat] ?? [];
  if (hand.length === 1) {
    const last = hand[0]!;
    if (last.suit !== 'joker') return last.suit;
  }

  const counts = suitCounts(hand);
  const held = ALL_SUITS.filter((suit) => counts[suit] > 0);
  if (held.length === 0) return pickRandomSuit();

  const maxInHand = Math.max(...held.map((suit) => counts[suit]!));
  const candidates = held.filter((suit) => counts[suit] === maxInHand);
  return candidates[Math.floor(Math.random() * candidates.length)]!;
}

function scorePlayableCard(card: PlayCard, hand: PlayCard[], top: NonNullable<RoomState['discardTop']>): number {
  if (card.suit === 'joker') return 0;

  const counts = suitCounts(hand);
  const sameSuit = counts[card.suit] ?? 0;
  // Shed short suits first; keep longer suits for flexibility.
  let score = (6 - sameSuit) * 12;

  if (card.rank === top.rank) score += 4;

  const effective = top.suit === 'joker' ? top.chosenSuit : top.suit;
  if (effective && card.suit !== effective && card.rank === top.rank) score += 2;

  return score;
}

function pickCardToPlay(hand: PlayCard[], top: NonNullable<RoomState['discardTop']>): PlayCard | null {
  const playable = hand.filter((c) => canPlayOnTop(c, top));
  if (playable.length === 0) return null;

  const withoutJoker = playable.filter((c) => c.suit !== 'joker');
  const pool = withoutJoker.length > 0 ? withoutJoker : playable;

  let best: PlayCard | null = null;
  let bestScore = -Infinity;
  for (const card of pool) {
    const score = scorePlayableCard(card, hand, top);
    if (score > bestScore) {
      bestScore = score;
      best = card;
    }
  }
  return best;
}

export function addOneBot(room: RoomState): { ok: boolean; error?: string } {
  if (!AUTO_FILL_BOTS) return { ok: false, error: 'disabled' };
  const seat = firstFreeSeat(room);
  if (seat === null) return { ok: false, error: 'full' };
  const used = new Set(
    room.seats.filter(Boolean).map((s) => s!.name.toLowerCase()),
  );
  const names = botNames(room.lang);
  const pick =
    names.find((n) => !used.has(n.toLowerCase())) ??
    `Bot ${seat + 1}`;
  const token = `${BOT_TOKEN_PREFIX}${room.id}-s${seat}-${seat}`;
  const join = joinRoom(room, token, pick);
  if (!join.ok) return { ok: false, error: join.error };
  return { ok: true };
}

export function fillTestBots(room: RoomState): void {
  if (!AUTO_FILL_BOTS) return;
  const names = botNames(room.lang);
  let nameIdx = 0;
  for (let seat = 0; seat < room.seats.length; seat += 1) {
    if (room.seats[seat]) continue;
    const token = `${BOT_TOKEN_PREFIX}${room.id}-s${seat}`;
    const name = names[nameIdx] ?? `Bot ${seat + 1}`;
    nameIdx += 1;
    joinRoom(room, token, name);
  }
}

/**
 * Run bot turns until a human must act or the hand ends.
 * Call after mutations and on state polling so bots keep the game moving.
 */
export function runBotTurns(room: RoomState, maxSteps = 64): void {
  if (!AUTO_FILL_BOTS || room.phase !== 'playing') return;
  syncActiveTurnSeat(room);

  for (let step = 0; step < maxSteps; step += 1) {
    if (room.phase !== 'playing') return;

    if (room.pendingSuitSeat !== null) {
      const seat = room.pendingSuitSeat;
      const token = room.seats[seat]?.token;
      if (!token || !isBotToken(token)) return;
      const eligibleAt = (room.turnStartedAt ?? 0) + BOT_TURN_DELAY_MS;
      if (Date.now() < eligibleAt) return;
      const res = chooseSuit(room, token, pickSuitForBot(room, seat));
      if (!res.ok) return;
      continue;
    }

    const turn = room.turnSeat;
    if (turn === null) return;
    const token = room.seats[turn]?.token;
    if (!token || !isBotToken(token)) return;

    const eligibleAt = (room.turnStartedAt ?? 0) + BOT_TURN_DELAY_MS;
    if (Date.now() < eligibleAt) return;

    const top = room.discardTop;
    if (!top) return;

    const card = pickCardToPlay(room.hands[turn]!, top);
    if (card) {
      const res = playCard(room, token, card.id);
      if (!res.ok) {
        drawCard(room, token);
      } else if (room.pendingSuitSeat === turn) {
        chooseSuit(room, token, pickSuitForBot(room, turn));
      }
    } else {
      drawCard(room, token);
    }
  }
}