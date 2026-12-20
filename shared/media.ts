/**
 * ✦ YOUR PHOTOS AND VIDEOS ✦
 * Every section has a frame. Files live in /public/media as web-sized copies of the originals in the
 * Cloudflare R2 bucket "ever-store" (the originals are 2–33 MB; these are 100–350 KB so phones load fast).
 * `pos` is the CSS object-position: which part of the photo stays in view when the frame crops it.
 * For a video: type: 'video', src an H.264 .mp4 (not HEVC: most Android phones can't play it), plus a poster.
 */
export type Media = { type: 'image' | 'video'; src: string; poster?: string; alt: string; caption?: string; ratio: string; pos?: string }

const m = (file: string) => `/media/${file}`

export const media = {
  hero: { type: 'image', src: m('brick-wall.jpg'), alt: 'Emma and Suabi by a brick wall', ratio: '3 / 4', pos: '50% 40%' },
  notes: { type: 'image', src: m('campus-together.jpg'), alt: 'Emma and Suabi on campus', caption: 'Campus days', ratio: '6 / 7', pos: '50% 45%' },
  falling: { type: 'video', src: m('selfie.mp4'), poster: m('selfie-poster.jpg'), alt: 'A video selfie of the two of them', ratio: '9 / 16' },
  apartHer: { type: 'image', src: m('emma-campus.jpg'), alt: 'Emma', caption: 'Her', ratio: '7 / 9', pos: '50% 30%' },
  apartHim: { type: 'image', src: m('suabi-campus.jpg'), alt: 'Suabi', caption: 'Him', ratio: '7 / 9', pos: '50% 25%' },
  sameTown: { type: 'image', src: m('white-shirts-bw.jpg'), alt: 'Emma and Suabi in white shirts', caption: 'Same town again', ratio: '16 / 9', pos: '50% 22%' },
  pulled: [
    { type: 'image', src: m('emma-floral.jpg'), alt: 'Emma in a floral shirt', ratio: '4 / 3', pos: '50% 28%' },
    { type: 'image', src: m('tree-bw.jpg'), alt: 'The two of them in a field', ratio: '4 / 3', pos: '50% 55%' },
    { type: 'image', src: m('brick-wall-2.jpg'), alt: 'Emma and Suabi at the wall', ratio: '4 / 3', pos: '50% 38%' }
  ],
  forever: { type: 'image', src: m('golden-arch.jpg'), alt: 'Emma and Suabi in golden light', caption: 'Forever, starting now', ratio: '4 / 5', pos: '44% 60%' },
  moments: [
    { type: 'image', src: m('golden-arch.jpg'), alt: 'Golden hour', caption: 'Golden hour', ratio: '1 / 1' },
    { type: 'image', src: m('campus-together.jpg'), alt: 'On campus', caption: 'On campus', ratio: '3 / 4' },
    { type: 'image', src: m('tree-bw.jpg'), alt: 'Under the tree', caption: 'Under the tree', ratio: '1 / 1' },
    { type: 'image', src: m('mirror-selfie.jpg'), alt: 'Mirror, mirror', caption: 'Mirror, mirror', ratio: '9 / 16' },
    { type: 'image', src: m('white-shirts-bw.jpg'), alt: 'White shirts', caption: 'White shirts', ratio: '1 / 1' },
    { type: 'image', src: m('emma-floral.jpg'), alt: 'Emma', caption: 'Her', ratio: '3 / 4' },
    { type: 'image', src: m('brick-wall.jpg'), alt: 'The wall', caption: 'The wall', ratio: '3 / 4' }
  ]
} satisfies Record<string, Media | Media[]>
