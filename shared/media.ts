/**
 * ✦ YOUR PHOTOS AND VIDEOS ✦
 * Every section has a frame. Files live in /public/media as web-sized copies of the originals in the
 * Cloudflare R2 bucket "ever-store" (media.ab-tt.com). Originals are 0.3–61 MB; these are 0.1–1.6 MB.
 * `pos` is the CSS object-position: which part of the photo stays in view when the frame crops it.
 * Videos are H.264 .mp4 (iPhone HEVC doesn't play on most Android phones), muted, with a poster frame.
 */
export type Media = { type: 'image' | 'video'; src: string; poster?: string; alt: string; caption?: string; ratio: string; pos?: string }

const m = (file: string) => `/media/${file}`

export const media = {
  notes: { type: 'image', src: m('campus-together.jpg'), alt: 'Emma and Suabi on campus', caption: 'Campus days', ratio: '6 / 7', pos: '50% 45%' },
  falling: { type: 'video', src: m('selfie.mp4'), poster: m('selfie-poster.jpg'), alt: 'A video selfie of the two of them', ratio: '9 / 16' },
  apartHer: { type: 'image', src: m('her-campus.jpg'), alt: 'Suabi', caption: 'Her', ratio: '7 / 9', pos: '50% 30%' },
  apartHim: { type: 'image', src: m('him-steps.jpg'), alt: 'Emma', caption: 'Him', ratio: '7 / 9', pos: '50% 22%' },
  sameTown: { type: 'image', src: m('white-shirts-bw.jpg'), alt: 'Emma and Suabi in white shirts', caption: 'Same town again', ratio: '16 / 9', pos: '50% 22%' },
  pulled: [
    { type: 'image', src: m('field-joy.jpg'), alt: 'The two of them in a field, arms up', ratio: '4 / 3', pos: '50% 32%' },
    { type: 'image', src: m('tree-bw.jpg'), alt: 'The two of them under a tree', ratio: '4 / 3', pos: '50% 55%' },
    { type: 'image', src: m('field-dance.jpg'), alt: 'Dancing in the field', ratio: '4 / 3', pos: '50% 38%' }
  ],
  forever: { type: 'image', src: m('golden-arch.jpg'), alt: 'Emma and Suabi in golden light', caption: 'Forever, starting now', ratio: '4 / 5', pos: '44% 60%' },
  moments: [
    { type: 'image', src: m('brick-wall.jpg'), alt: 'By the brick wall', caption: 'The wall', ratio: '3 / 4' },
    { type: 'image', src: m('red-hug.jpg'), alt: 'Suabi hugging Emma from behind', caption: 'That red top', ratio: '9 / 16', pos: '50% 35%' },
    { type: 'video', src: m('hug.mp4'), poster: m('hug-poster.jpg'), alt: 'A video of the two of them hugging', caption: 'Ten seconds of us', ratio: '9 / 16' },
    { type: 'image', src: m('hair-day.jpg'), alt: 'Suabi doing Emma’s hair', caption: 'Hair day', ratio: '9 / 16', pos: '50% 45%' },
    { type: 'image', src: m('field-sitting.jpg'), alt: 'Sitting together under the trees', caption: 'Under the trees', ratio: '3 / 4' },
    { type: 'video', src: m('dance.mp4'), poster: m('dance-poster.jpg'), alt: 'A video of the two of them dancing', caption: 'We dance now', ratio: '9 / 16' },
    { type: 'image', src: m('her-floral.jpg'), alt: 'Suabi in a floral shirt', caption: 'Her', ratio: '3 / 4', pos: '50% 28%' },
    { type: 'video', src: m('sunset.mp4'), poster: m('sunset-poster.jpg'), alt: 'A video at sunset in an open field', caption: 'Golden hour', ratio: '9 / 16' },
    { type: 'image', src: m('mirror-selfie.jpg'), alt: 'A mirror selfie', caption: 'Mirror, mirror', ratio: '9 / 16' }
  ]
} satisfies Record<string, Media | Media[]>
