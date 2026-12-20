/**
 * ✦ YOUR PHOTOS AND VIDEOS ✦
 * Every section has a frame. Swap any `src` for your own file in /public/media (e.g. '/media/class.jpg').
 * For a video, set type: 'video', point src at an .mp4 (and optionally a poster image). Videos play muted and loop
 * while they're on screen. Keep the shape (`ratio`) close to your picture so nothing gets cropped badly.
 */
export type Media = { type: 'image' | 'video'; src: string; poster?: string; alt: string; caption?: string; ratio: string }

const ph = (seed: string, w: number, h: number) => `https://picsum.photos/seed/${seed}/${w}/${h}`

export const media = {
  hero: { type: 'image', src: ph('es-hero', 900, 1200), alt: 'Emma and Suabi', ratio: '3 / 4' },
  notes: { type: 'image', src: ph('es-class', 700, 820), alt: 'Us in class', caption: 'Year three · placeholder', ratio: '6 / 7' },
  falling: { type: 'image', src: ph('es-falling', 600, 1100), alt: 'The early days', caption: 'placeholder', ratio: '9 / 16' },
  apartHer: { type: 'image', src: ph('es-her', 700, 900), alt: 'Emma at graduation', caption: 'Her · 2022', ratio: '7 / 9' },
  apartHim: { type: 'image', src: ph('es-him', 700, 900), alt: 'Suabi at graduation', caption: 'Him · 2022', ratio: '7 / 9' },
  sameTown: { type: 'image', src: ph('es-town', 1200, 700), alt: 'The national service year', caption: 'The same town · placeholder', ratio: '16 / 9' },
  pulled: [
    { type: 'image', src: ph('es-p1', 800, 600), alt: 'Placeholder moment', caption: 'placeholder', ratio: '4 / 3' },
    { type: 'image', src: ph('es-p2', 800, 600), alt: 'Placeholder moment', caption: 'placeholder', ratio: '4 / 3' },
    { type: 'image', src: ph('es-p3', 800, 600), alt: 'Placeholder moment', caption: 'placeholder', ratio: '4 / 3' }
  ],
  forever: { type: 'image', src: ph('es-yes', 800, 1000), alt: 'The yes', caption: 'The yes · placeholder', ratio: '4 / 5' },
  moments: [
    { type: 'image', src: ph('lav1', 700, 900), alt: 'The library, again', caption: 'The library, again', ratio: '7 / 9' },
    { type: 'image', src: ph('rose2', 900, 650), alt: 'Study date', caption: 'Study date no. 1', ratio: '9 / 6.5' },
    { type: 'image', src: ph('dusk3', 700, 900), alt: 'Matching tired faces', caption: 'Matching tired faces', ratio: '7 / 9' },
    { type: 'image', src: ph('orbit4', 900, 900), alt: 'Graduation day', caption: 'Graduation day', ratio: '1 / 1' },
    { type: 'image', src: ph('north5', 700, 950), alt: 'Long distance', caption: 'Long walks, long distance', ratio: '7 / 9.5' },
    { type: 'image', src: ph('ta6', 900, 650), alt: 'Back together', caption: 'Back together', ratio: '9 / 6.5' },
    { type: 'image', src: ph('ring7', 700, 900), alt: 'Her master’s', caption: 'Her master’s', ratio: '7 / 9' }
  ]
} satisfies Record<string, Media | Media[]>
