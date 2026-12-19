export type AppView = 'home' | 'review' | 'interviews';

export interface AppUrlState {
  lessonId: string | null;
  /** 0-indexed step inside the lesson */
  stepIndex: number;
  present: boolean;
  view?: AppView;
}

export function parseUrlState(search: string): AppUrlState {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const rawLesson = params.get('lesson')?.trim() ?? '';
  const lessonId = rawLesson.length > 0 ? rawLesson : null;

  const rawStep = params.get('step');
  const parsedStep = rawStep ? Number.parseInt(rawStep, 10) : 1;
  const stepIndex = Number.isFinite(parsedStep) && parsedStep >= 1 ? parsedStep - 1 : 0;

  const present = params.get('present') === '1';

  const rawView = params.get('view');
  const view: AppView | undefined =
    !lessonId && (rawView === 'review' || rawView === 'interviews') ? rawView : undefined;

  return { lessonId, stepIndex, present, ...(view ? { view } : {}) };
}

export function buildUrlSearch(state: AppUrlState): string {
  const params = new URLSearchParams();
  if (state.lessonId) {
    params.set('lesson', state.lessonId);
    if (state.stepIndex > 0) {
      params.set('step', String(state.stepIndex + 1));
    }
  } else if (state.view && state.view !== 'home') {
    params.set('view', state.view);
  }
  if (state.present) {
    params.set('present', '1');
  }
  const str = params.toString();
  return str.length > 0 ? `?${str}` : '';
}

export function readWindowUrlState(): AppUrlState {
  if (typeof window === 'undefined') {
    return { lessonId: null, stepIndex: 0, present: false };
  }
  return parseUrlState(window.location.search);
}

export function writeWindowUrlState(
  state: AppUrlState,
  mode: 'push' | 'replace' = 'replace',
): void {
  if (typeof window === 'undefined') return;
  const search = buildUrlSearch(state);
  const nextUrl = `${window.location.pathname}${search}${window.location.hash}`;
  if (nextUrl === `${window.location.pathname}${window.location.search}${window.location.hash}`) {
    return;
  }
  if (mode === 'push') {
    window.history.pushState(null, '', nextUrl);
  } else {
    window.history.replaceState(null, '', nextUrl);
  }
}

export function buildShareableUrl(state: AppUrlState): string {
  if (typeof window === 'undefined') return buildUrlSearch(state);
  const search = buildUrlSearch({ ...state, present: false });
  return `${window.location.origin}${window.location.pathname}${search}`;
}
