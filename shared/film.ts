/**
 * ✦ THE CUE SHEET ✦
 * Everything about the film's timing lives here. All times are in seconds from the start of the film.
 *
 * To use the real song:
 *   1. Run Demucs:  demucs -n htdemucs_6s "song.mp3"   (gives drums, bass, other, vocals, guitar, piano)
 *   2. Put the stems in /public/audio as piano.mp3, bass.mp3, drums.mp3, vocals.mp3
 *      (any stem whose file is missing falls back to a synthesized placeholder, so you can add them one by one)
 *   3. Edit `enter`, `scenes`, `hold`, `bpm` and `beatOffset` below to match the song.
 *   4. Open  /experience?scrub=1  to drag through the film without sound and check each scene.
 */
export const film = {
  duration: 180, // total length in seconds (the final scene holds until here)
  startAt: 0, // seconds to skip into the stem files (if the film should start mid-song)

  // Tempo, used to make the figures step, bob and buzz on the beat.
  bpm: 96,
  beatOffset: 0, // time of the very first beat, in seconds

  stems: {
    piano: '/audio/piano.mp3',
    bass: '/audio/bass.mp3',
    drums: '/audio/drums.mp3',
    vocals: '/audio/vocals.mp3'
  },

  // When each stem fades in (the order you described: piano, bass, drums, then vocals at the chorus).
  enter: { piano: 0, bass: 24, drums: 48, vocals: 128 },

  // The chapters. Each draws its own stick-figure scene between `from` and `to`.
  scenes: [
    { id: 'text', from: 0, to: 24 }, //      2021 · the text about lecture notes   (piano alone)
    { id: 'walk', from: 24, to: 48 }, //     the study dates, walking together      (+ bass)
    { id: 'grad', from: 48, to: 78 }, //     2022 · graduation, then the fork       (+ drums)
    { id: 'apart', from: 78, to: 110 }, //   apart: his job, her master's
    { id: 'slot', from: 110, to: 128 }, //   the NSS TA slot, passed to her
    { id: 'chorus', from: 128, to: 168 }, // "wherever you go..." hold to bring us together (+ vocals, full mix)
    { id: 'wedding', from: 168, to: 180 } // Sandema, 9 January 2027
  ],

  // The hold-to-reunite moment. While the guest holds, the figures walk toward each other.
  // If they let go the music muffles and the figures drift back. If they never hold, we still meet by `to`.
  hold: { from: 130, to: 164 },

  // Handwritten captions along the bottom.
  captions: [
    { from: 1, to: 9, text: 'It started with a text.' },
    { from: 13, to: 23, text: 'Lecture notes. Of all things.' },
    { from: 26, to: 36, text: 'Then study dates.' },
    { from: 37, to: 47, text: 'Then every day.' },
    { from: 50, to: 58, text: '2022. We graduated.' },
    { from: 66, to: 77, text: 'And the road forked.' },
    { from: 80, to: 93, text: 'He got a job.' },
    { from: 94, to: 108, text: 'She started her master’s.' },
    { from: 112, to: 126, text: 'He passed her the TA slot.' },
    { from: 132, to: 163, text: 'Wherever you go, that’s where I’ll follow.' },
    { from: 170, to: 179, text: 'See you in Sandema.' }
  ],

  // Phone vibrations at specific moments (Android; iPhones do not support web vibration).
  haptics: [
    { t: 6.4, pattern: [40, 60, 40] }, //  his text arrives
    { t: 12.4, pattern: [40, 60, 40] }, // her reply
    { t: 18.4, pattern: [40, 60, 40] }, // his answer
    { t: 59, pattern: [90, 40, 90, 40, 160] }, // caps thrown
    { t: 119.5, pattern: [30, 40, 30, 40, 30] } // the paper plane lands
  ]
} as const

export type SceneId = (typeof film.scenes)[number]['id']
