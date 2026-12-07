export type PileRoute =
  | 'hub'
  | 'deck'
  | 'deck/suits'
  | 'deck/ranks'
  | 'deck/courts'
  | 'deck/catalog'
  | 'learn'
  | 'learn/rules'
  | 'learn/timed'
  | 'learn/classic'
  | 'play'
  | 'play/fate';

export type MagisterNavState = {
  v: 1;
  pile: PileRoute;
  panel: string | null;
  panelReturn: string | null;
  instruct?: number;
  playScreen?: string;
  playTimedDoor?: boolean;
  online?: 'setup' | 'invite' | 'room';
  room?: string | null;
};

export type AppHistoryHooks = {
  read: () => MagisterNavState;
  apply: (state: MagisterNavState) => void;
};

const MAGISTER_STATE_KEY = 'magister';

let hooks: AppHistoryHooks | null = null;
let applying = false;

function navStatesEqual(a: MagisterNavState, b: MagisterNavState): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function isApplyingAppHistory(): boolean {
  return applying;
}

function buildHref(state: MagisterNavState): string {
  const url = new URL(window.location.href);
  url.hash = '';
  if (state.room) url.searchParams.set('room', state.room);
  else url.searchParams.delete('room');
  return `${url.pathname}${url.search}${url.hash}`;
}

export function replaceAppHistory(): void {
  if (!hooks) return;
  const state = hooks.read();
  window.history.replaceState({ [MAGISTER_STATE_KEY]: state }, '', buildHref(state));
}

export function commitAppHistory(): void {
  if (applying || !hooks) return;
  const next = hooks.read();
  const current = window.history.state?.[MAGISTER_STATE_KEY] as MagisterNavState | undefined;
  if (current && navStatesEqual(current, next)) return;
  window.history.pushState({ [MAGISTER_STATE_KEY]: next }, '', buildHref(next));
}

export function backAppHistory(): void {
  window.history.back();
}

export function installAppHistory(nextHooks: AppHistoryHooks): void {
  hooks = nextHooks;
  window.addEventListener('popstate', (event) => {
    const state = event.state?.[MAGISTER_STATE_KEY] as MagisterNavState | undefined;
    if (!state || !hooks) return;
    applying = true;
    try {
      hooks.apply(state);
    } finally {
      applying = false;
    }
  });
}