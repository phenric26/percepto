export type AppView = 'home' | 'review' | 'interviews';

export interface AppUrlState {
  lessonId: string | null;
  /** 0-indexed step inside the lesson */
  stepIndex: number;
  present: boolean;
  view?: AppView;
}

export function parseUrlState(search: string, pathname: string = '/'): AppUrlState {
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  let lessonId: string | null = null;
  let view: AppView | undefined;

  if (cleanPath.startsWith('/licao/')) {
    const slug = decodeURIComponent(cleanPath.slice('/licao/'.length)).trim();
    if (slug.length > 0) lessonId = slug;
  } else if (cleanPath === '/revisao') {
    view = 'review';
  } else if (cleanPath === '/entrevistas') {
    view = 'interviews';
  }

  // Backwards compatibility for legacy ?lesson= and ?view= URLs
  if (!lessonId && !view) {
    const rawLesson = params.get('lesson')?.trim() ?? '';
    if (rawLesson.length > 0) {
      lessonId = rawLesson;
    } else {
      const rawView = params.get('view');
      if (rawView === 'review' || rawView === 'interviews') {
        view = rawView;
      }
    }
  }

  const rawStep = params.get('step');
  const parsedStep = rawStep ? Number.parseInt(rawStep, 10) : 1;
  const stepIndex = Number.isFinite(parsedStep) && parsedStep >= 1 ? parsedStep - 1 : 0;
  const present = params.get('present') === '1';

  return { lessonId, stepIndex, present, ...(view ? { view } : {}) };
}

export function buildUrlPath(state: AppUrlState): string {
  let pathname = '/';
  if (state.lessonId) {
    pathname = `/licao/${encodeURIComponent(state.lessonId)}`;
  } else if (state.view === 'review') {
    pathname = '/revisao';
  } else if (state.view === 'interviews') {
    pathname = '/entrevistas';
  }

  const params = new URLSearchParams();
  if (state.lessonId && state.stepIndex > 0) {
    params.set('step', String(state.stepIndex + 1));
  }
  if (state.present) {
    params.set('present', '1');
  }
  const str = params.toString();
  return str.length > 0 ? `${pathname}?${str}` : pathname;
}

/** Kept for backwards-compatible callers/tests */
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
  return parseUrlState(window.location.search, window.location.pathname);
}

export function writeWindowUrlState(
  state: AppUrlState,
  mode: 'push' | 'replace' = 'replace',
): void {
  if (typeof window === 'undefined') return;
  const nextPath = buildUrlPath(state);
  const nextUrl = `${nextPath}${window.location.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextUrl === currentUrl) return;
  if (mode === 'push') {
    window.history.pushState(null, '', nextUrl);
  } else {
    window.history.replaceState(null, '', nextUrl);
  }
}

export function buildShareableUrl(state: AppUrlState): string {
  const path = buildUrlPath({ ...state, present: false });
  if (typeof window === 'undefined') return path;
  return `${window.location.origin}${path}`;
}
