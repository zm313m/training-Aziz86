/** Opens a page with a full load, after signing in or out, so that nothing made for someone else stays on the screen. */
export const openFresh = (path: string) => window.location.assign(path);
