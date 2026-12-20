/**
 * ✦ THE SOUNDTRACK ✦
 * Two songs. Song one plays from the opening through chapter 5; song two comes in on
 * "Forever, starting now" and carries the invitation, the road, the moments and the RSVP.
 * Scrolling back up brings song one back (it picks up where it left off).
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
    { src: '/audio/placeholder-song-1.wav', start: 0, volume: 0.9, title: 'Song one (placeholder)' },
    { src: '/audio/placeholder-song-2.wav', start: 0, volume: 0.9, title: 'Song two (placeholder)' }
  ],
  /** crossfade length in seconds */
  fade: 2.5
} as const
