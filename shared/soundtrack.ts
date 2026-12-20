/**
 * ✦ THE SOUNDTRACK ✦
 * One song (Johnny) plays from the tap-to-open all the way to the RSVP.
 * Add a second entry to bring back the hand-off: song two then comes in on "Forever, starting now"
 * and scrolling back up returns to song one.
 *
 * src:    an mp3/m4a link. Same-site files in /public/audio are simplest. If the files live on
 *         Cloudflare (R2 etc.), the bucket must allow CORS from the site's domain, or the browser
 *         will play them silently.
 * start:  seconds into the song to begin from (skip a long intro).
 * volume: 0..1
 * Songs loop if a guest lingers longer than the track.
 */
export const soundtrack = {
  songs: [
    { src: '/audio/johnny.mp3', start: 0, volume: 0.9, title: 'Johnny' }
  ],
  /** crossfade length in seconds */
  fade: 2.5
} as const
