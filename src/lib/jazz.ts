// Sound of the four senses, played live by the browser. There is no recording, so no music licence
// is involved. Starts only after a tap.
//   «Звук»   — a jazz trio (walking bass, piano, brushes) with vinyl crackle
//   «Аромат» — a slow Italian evening: electric piano and a plucked melody
//   «Час»    — a watch: tick, tock
//   «Дотик»  — a ballad with a saxophone, plus the rustle of leather under the finger

import type { SenseId } from "@/content/senses";
import { aromaTune, touchTune, type Tune } from "./tunes";

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const TRIO_BEAT = 60 / 92;
const VOLUME: Record<SenseId, number> = { sound: 0.75, aroma: 0.8, time: 0.8, touch: 0.8 };

// Each bar: four bass notes and the piano chord (Dm7, G7, Cmaj7, A7).
const BARS = [
  { bass: [38, 41, 45, 44], chord: [53, 57, 60, 64] },
  { bass: [43, 47, 50, 49], chord: [53, 57, 59, 64] },
  { bass: [48, 52, 55, 57], chord: [52, 55, 59, 62] },
  { bass: [45, 49, 52, 40], chord: [55, 58, 61, 66] },
];

export function createJazz(onBeat: (on: boolean) => void) {
  const ac = new AudioContext();
  const master = ac.createGain();
  const warm = ac.createBiquadFilter();
  master.gain.value = 1;
  warm.type = "lowpass";
  warm.frequency.value = 5200;
  master.connect(warm).connect(ac.destination);

  // A small room, so the melody does not sound dry.
  const room = ac.createConvolver();
  const echo = ac.createBuffer(2, ac.sampleRate * 1.8, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const e = echo.getChannelData(ch);
    for (let i = 0; i < e.length; i++) e[i] = (Math.random() * 2 - 1) * (1 - i / e.length) ** 3;
  }
  room.buffer = echo;
  const wet = ac.createGain();
  wet.gain.value = 0.22;
  room.connect(wet).connect(master);

  // Every sense plays into its own bus: switching fades out the old one with all its long notes.
  let bus: GainNode | null = null;
  const out = () => bus ?? master;

  const noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate);
  const n = noise.getChannelData(0);
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;

  const crackle = ac.createBuffer(1, ac.sampleRate * 7, ac.sampleRate);
  const c = crackle.getChannelData(0);
  for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * 0.006;
  for (let k = 0; k < 75; k++) {
    const at = Math.floor(Math.random() * (c.length - 300));
    const vol = 0.05 + Math.random() * 0.16;
    for (let i = 0; i < 70; i++) c[at + i] += (Math.random() * 2 - 1) * vol * Math.exp(-i / 12);
  }

  let record: AudioBufferSourceNode | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;
  const beats = new Set<ReturnType<typeof setTimeout>>();
  let step = 0;
  let next = 0;

  const tone = (f: number, t: number, len: number, vol: number, type: OscillatorType, cut: number) => {
    const o = ac.createOscillator();
    const g = ac.createGain();
    const l = ac.createBiquadFilter();
    o.type = type;
    o.frequency.value = f;
    l.type = "lowpass";
    l.frequency.setValueAtTime(cut, t);
    l.frequency.exponentialRampToValueAtTime(cut * 0.35, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(l).connect(g).connect(out());
    o.start(t);
    o.stop(t + len + 0.05);
  };
  const hit = (t: number, len: number, vol: number, freq: number) => {
    const s = ac.createBufferSource();
    const g = ac.createGain();
    const b = ac.createBiquadFilter();
    s.buffer = noise;
    b.type = "bandpass";
    b.frequency.value = freq;
    b.Q.value = 0.7;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(b).connect(g).connect(out());
    s.start(t, Math.random() * 3);
    s.stop(t + len);
  };
  const piano = (t: number, notes: number[], len: number, vol: number) =>
    notes.forEach((m, i) => {
      tone(hz(m), t + i * 0.012, len, vol, "triangle", 1800);
      tone(hz(m) * 2.001, t + i * 0.012, len * 0.4, vol * 0.18, "sine", 3000);
    });
  const later = (fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      beats.delete(id);
      fn();
    }, ms);
    beats.add(id);
  };

  // Electric piano: a soft sine with a short bell on top.
  const keys = (t: number, notes: number[], len: number, vol: number) =>
    notes.forEach((m, i) => {
      tone(hz(m), t + i * 0.018, len, vol, "sine", 2400);
      tone(hz(m) * 4, t + i * 0.018, 0.35, vol * 0.1, "sine", 5000);
    });

  // Plucked string: bright start, quick fade.
  const pluck = (t: number, midi: number, len: number, vol: number) => {
    tone(hz(midi), t, Math.max(0.7, len * 1.3), vol, "triangle", 3600);
    tone(hz(midi) * 2, t, 0.3, vol * 0.3, "sawtooth", 3000);
  };

  // Saxophone: reed (two saws) through the resonances of the horn, with breath, a small scoop
  // into the note and vibrato that comes in late.
  const sax = (t: number, midi: number, len: number, vol: number) => {
    const end = t + len;
    const g = ac.createGain();
    const low = ac.createBiquadFilter();
    const horn = ac.createBiquadFilter();
    const reedy = ac.createBiquadFilter();
    low.type = "lowpass";
    low.Q.value = 0.8;
    low.frequency.setValueAtTime(700, t);
    low.frequency.linearRampToValueAtTime(2300, t + 0.09);
    low.frequency.linearRampToValueAtTime(1500, end);
    horn.type = reedy.type = "peaking";
    horn.frequency.value = 620;
    horn.gain.value = 7;
    reedy.frequency.value = 1450;
    reedy.gain.value = 5;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.07);
    g.gain.linearRampToValueAtTime(vol * 0.78, t + Math.max(0.1, len * 0.7));
    g.gain.linearRampToValueAtTime(0.0001, end + 0.09);

    const vibrato = ac.createOscillator();
    const depth = ac.createGain();
    vibrato.frequency.value = 5.1;
    depth.gain.setValueAtTime(0, t);
    depth.gain.setValueAtTime(0, t + Math.min(0.3, len * 0.5));
    depth.gain.linearRampToValueAtTime(len > 0.7 ? 17 : 0, t + Math.max(0.35, len * 0.8));
    vibrato.connect(depth);
    vibrato.start(t);
    vibrato.stop(end + 0.1);

    for (const [detune, level] of [[-4, 0.5], [5, 0.5]]) {
      const o = ac.createOscillator();
      const l = ac.createGain();
      o.type = "sawtooth";
      o.frequency.value = hz(midi);
      o.detune.setValueAtTime(detune - 70, t);
      o.detune.linearRampToValueAtTime(detune, t + 0.08);
      depth.connect(o.detune);
      l.gain.value = level;
      o.connect(l).connect(low);
      o.start(t);
      o.stop(end + 0.1);
    }
    const breath = ac.createBufferSource();
    const air = ac.createGain();
    breath.buffer = noise;
    breath.loop = true;
    air.gain.value = 0.05;
    breath.connect(air).connect(low);
    breath.start(t, Math.random() * 3);
    breath.stop(end + 0.1);

    low.connect(horn).connect(reedy).connect(g).connect(out());
  };

  const trio = (t: number, n: number) => {
    const b = n % 4;
    const { bass, chord } = BARS[Math.floor(n / 4) % 4];
    const off = t + TRIO_BEAT * 0.66;
    tone(hz(bass[b]), t, TRIO_BEAT * 0.95, 0.36, "triangle", 620);
    tone(hz(bass[b]), t, TRIO_BEAT * 0.8, 0.22, "sine", 400);
    hit(t, 0.22, 0.075, 7600);
    if (b % 2) {
      hit(off, 0.12, 0.05, 8200);
      hit(t, 0.28, 0.05, 2600);
    }
    if (b === 0 && Math.random() < 0.85) piano(t, chord, TRIO_BEAT * 1.7, 0.075);
    if (b === 1 && Math.random() < 0.6) piano(off, chord, TRIO_BEAT * 0.7, 0.055);
    if (b === 3 && Math.random() < 0.45) piano(off, chord, TRIO_BEAT * 0.6, 0.05);
    if (n > 7 && Math.random() < 0.42) {
      const m = chord[Math.floor(Math.random() * 4)] + 12;
      tone(hz(m), Math.random() < 0.5 ? t : off, TRIO_BEAT * 1.3, 0.075, "sine", 2600);
    }
    later(() => {
      onBeat(true);
      later(() => onBeat(false), 130);
    }, Math.max(0, (t - ac.currentTime) * 1000));
  };

  // One beat of a written tune: bass on 1 and 3, chord, brushes and the notes that start here.
  const written = (tune: Tune, lead: (t: number, midi: number, len: number) => void) => (t: number, n: number) => {
    const beat = 60 / tune.bpm;
    const b = n % 4;
    const bar = tune.bars[Math.floor(n / 4) % tune.bars.length];
    if (b % 2 === 0) {
      const m = b ? bar.fifth : bar.root;
      tone(hz(m), t, beat * 1.8, 0.3, "triangle", 520);
      tone(hz(m), t, beat * 1.5, 0.18, "sine", 400);
    }
    if (b === 0) keys(t, bar.chord, beat * 3.2, 0.06);
    if (b === 2) keys(t + beat * 0.5, bar.chord, beat * 1.2, 0.035);
    hit(t, 0.3, b % 2 ? 0.045 : 0.022, 5200);
    hit(t + beat * 0.66, 0.1, 0.018, 7600);
    for (const [at, midi, len] of bar.melody) {
      if (Math.floor(at) === b) lead(t + (at - b) * beat, midi, len * beat);
    }
  };

  // Tick is higher than tock, like the two sides of a watch escapement.
  const watch = (t: number, n: number) => {
    const f = n % 2 ? 1900 : 2600;
    hit(t, 0.035, 0.9, f);
    tone(f, t, 0.05, 0.16, "sine", 6000);
    tone(n % 2 ? 520 : 680, t, 0.07, 0.12, "triangle", 2000);
    hit(t + 0.07, 0.02, 0.22, f * 1.3);
  };

  const parts: Record<SenseId, { beat: number; play: (t: number, n: number) => void }> = {
    sound: { beat: TRIO_BEAT, play: trio },
    aroma: { beat: 60 / aromaTune.bpm, play: written(aromaTune, (t, m, len) => pluck(t, m, len, 0.17)) },
    time: { beat: 0.5, play: watch },
    touch: { beat: 60 / touchTune.bpm, play: written(touchTune, (t, m, len) => sax(t, m, len * 0.96, 0.15)) },
  };

  const silence = () => {
    clearInterval(timer);
    beats.forEach(clearTimeout);
    beats.clear();
    onBeat(false);
    record?.stop(ac.currentTime + 0.8);
    record = null;
    const old = bus;
    bus = null;
    if (!old) return;
    old.gain.cancelScheduledValues(ac.currentTime);
    old.gain.setTargetAtTime(0, ac.currentTime, 0.12);
    setTimeout(() => old.disconnect(), 1200);
  };

  return {
    play(id: SenseId) {
      silence();
      void ac.resume();
      bus = ac.createGain();
      bus.gain.setValueAtTime(0, ac.currentTime);
      bus.gain.setTargetAtTime(VOLUME[id], ac.currentTime, 0.12);
      bus.connect(master);
      if (id === "aroma" || id === "touch") bus.connect(room);
      if (id === "sound") {
        record = ac.createBufferSource();
        record.buffer = crackle;
        record.loop = true;
        record.connect(bus);
        record.start();
      }
      const { beat, play } = parts[id];
      step = 0;
      next = ac.currentTime + (id === "sound" ? 0.7 : 0.25);
      const schedule = () => {
        // After a long sleep of the tab, do not play all the missed beats at once.
        if (next < ac.currentTime) next = ac.currentTime + 0.05;
        while (next < ac.currentTime + 0.4) {
          play(next, step++);
          next += beat;
        }
      };
      schedule();
      timer = setInterval(schedule, 120);
    },
    /** Silence. */
    stop: silence,
    /** «Дотик»: the leather under the finger. */
    rustle(vol: number) {
      hit(ac.currentTime, 0.11, vol, 700 + Math.random() * 500);
    },
    dispose() {
      silence();
      void ac.close();
    },
  };
}
export type Jazz = ReturnType<typeof createJazz>;
