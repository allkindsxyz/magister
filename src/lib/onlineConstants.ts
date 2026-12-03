export const SEATS = 4;
export const HAND_SIZE = 8;
export const MIN_PLAYERS = 2;

export const BOT_TOKEN_PREFIX = 'mag-bot-';

/** Seat counts as online if last poll was within this window. */
export const ONLINE_PRESENCE_MS = 28_000;

export const TURN_TIME_OPTIONS = [15, 30, 60] as const;
export const DEFAULT_TURN_TIME_SEC = 60;
export const BOT_TURN_DELAY_MS = 1000;