// Written-out music of the first screen (our own melodies, no licence involved).
// A note is [beat in the bar, MIDI pitch, length in beats].

export type Note = [beat: number, midi: number, length: number];
export type Bar = { root: number; fifth: number; chord: number[]; melody: Note[] };
export type Tune = { bpm: number; bars: Bar[] };

/** «Аромат»: slow, warm Italian evening. Electric piano, plucked melody, soft bass. */
export const aromaTune: Tune = {
  bpm: 76,
  bars: [
    { root: 45, fifth: 40, chord: [55, 59, 60, 64], melody: [[0.5, 71, 0.5], [1, 72, 0.5], [1.5, 76, 1.5]] },
    { root: 38, fifth: 45, chord: [53, 57, 60, 64], melody: [[0, 74, 1], [1.5, 69, 0.5], [2, 72, 2]] },
    { root: 43, fifth: 38, chord: [53, 57, 59, 64], melody: [[0.5, 71, 0.5], [1, 74, 0.5], [1.5, 79, 1.5], [3.5, 77, 0.5]] },
    { root: 48, fifth: 43, chord: [52, 55, 59, 62], melody: [[0, 76, 3]] },
    { root: 41, fifth: 48, chord: [52, 57, 60, 64], melody: [[0.5, 69, 0.5], [1, 72, 0.5], [1.5, 76, 1], [3, 77, 1]] },
    { root: 47, fifth: 41, chord: [53, 57, 59, 62], melody: [[0, 74, 1.5], [2, 71, 1], [3, 69, 1]] },
    { root: 40, fifth: 47, chord: [53, 56, 59, 62], melody: [[0, 68, 1], [1, 71, 1], [2, 77, 1.5], [3.5, 76, 0.5]] },
    { root: 45, fifth: 40, chord: [54, 57, 60, 64], melody: [[0, 72, 1], [1, 71, 1], [2, 69, 2]] },
  ],
};

/** «Дотик»: late-night ballad led by a tenor saxophone. */
export const touchTune: Tune = {
  bpm: 66,
  bars: [
    { root: 43, fifth: 38, chord: [53, 57, 58, 62], melody: [[0, 62, 0.5], [0.5, 65, 0.5], [1, 70, 1.5], [2.5, 69, 0.5], [3, 67, 1]] },
    { root: 36, fifth: 43, chord: [52, 57, 58, 62], melody: [[0, 64, 1.5], [2, 67, 0.66], [2.66, 69, 0.34], [3, 70, 1]] },
    { root: 41, fifth: 36, chord: [52, 55, 57, 60], melody: [[0, 69, 2.5], [3, 65, 0.5], [3.5, 67, 0.5]] },
    { root: 38, fifth: 45, chord: [53, 57, 60, 64], melody: [[0, 69, 0.5], [0.5, 72, 1.5], [2, 65, 1.8]] },
    { root: 43, fifth: 38, chord: [53, 57, 58, 62], melody: [[0.5, 62, 0.5], [1, 65, 0.5], [1.5, 70, 1], [2.5, 74, 1.4]] },
    { root: 45, fifth: 40, chord: [55, 58, 61, 64], melody: [[0, 73, 1], [1, 70, 0.66], [1.66, 69, 0.34], [2, 67, 0.66], [2.66, 64, 1.2]] },
    { root: 38, fifth: 45, chord: [53, 57, 59, 64], melody: [[0, 65, 3]] },
    { root: 38, fifth: 45, chord: [53, 57, 59, 62], melody: [[1, 57, 0.5], [1.5, 62, 0.5], [2, 64, 1.5]] },
  ],
};
