// Footage loops: short, silent clips cut from released work, used in the opening and at the top
// of a series page. A loop is only ever taken from something already out, so nothing is spoiled.
//
// On an episode or a video extra:  "loop": "/loops/001-ep01.mp4", "loopStill": "/loops/001-ep01.jpg"
// The still is the clip's first frame: shown while it loads, behind it on wide screens, and instead
// of it for people who turn motion off.

export interface Film { src: string; still: string | null; label: string }

const pad = (n: number) => String(n).padStart(2, '0');
const isReleased = (show: any, n?: number) => !n || (show.episodes ?? []).some((e: any) => e.number === n && e.status === 'released');

/** The loops a show can use, newest first: released episodes, then extras that are out. */
export function filmsOf(show: any): Film[] {
  const eps = (show.episodes ?? [])
    .filter((e: any) => e.status === 'released' && e.loop)
    .sort((a: any, b: any) => b.number - a.number)
    .map((e: any) => ({ src: e.loop, still: e.loopStill ?? null, label: `No. ${show.slate} · Ep. ${pad(e.number)}${e.title ? ` · ${e.title}` : ''}` }));
  const extras = (show.extras ?? [])
    .filter((x: any) => x.type === 'video' && x.loop && isReleased(show, x.afterEpisode))
    .map((x: any) => ({ src: x.loop, still: x.loopStill ?? null, label: `No. ${show.slate} · ${x.title}` }));
  return [...eps, ...extras];
}

/** For the opening: one film from each series, newest series first, at most four. */
export function openingFilms(productions: any[]): Film[] {
  return productions
    .filter((p) => p.kind === 'Series')
    .reverse()
    .map((p) => filmsOf(p)[0])
    .filter(Boolean)
    .slice(0, 4);
}
