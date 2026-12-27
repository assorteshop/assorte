// «Звук»: a small jazz trio (walking bass, piano, brushes) with vinyl crackle, played live by the
// browser. There is no recording, so no music licence is involved. Starts only after a tap.

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const BEAT = 60 / 92;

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
  master.gain.value = 0;
  warm.type = "lowpass";
  warm.frequency.value = 5200;
  master.connect(warm).connect(ac.destination);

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
    o.connect(l).connect(g).connect(master);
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
    s.connect(b).connect(g).connect(master);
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

  const schedule = () => {
    // After a long sleep of the tab, do not play all the missed beats at once.
    if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.4) {
      const b = step % 4;
      const { bass, chord } = BARS[Math.floor(step / 4) % 4];
      const t = next;
      const off = t + BEAT * 0.66;
      tone(hz(bass[b]), t, BEAT * 0.95, 0.36, "triangle", 620);
      tone(hz(bass[b]), t, BEAT * 0.8, 0.22, "sine", 400);
      hit(t, 0.22, 0.075, 7600);
      if (b % 2) {
        hit(off, 0.12, 0.05, 8200);
        hit(t, 0.28, 0.05, 2600);
      }
      if (b === 0 && Math.random() < 0.85) piano(t, chord, BEAT * 1.7, 0.075);
      if (b === 1 && Math.random() < 0.6) piano(off, chord, BEAT * 0.7, 0.055);
      if (b === 3 && Math.random() < 0.45) piano(off, chord, BEAT * 0.6, 0.05);
      if (step > 7 && Math.random() < 0.42) {
        const m = chord[Math.floor(Math.random() * 4)] + 12;
        tone(hz(m), Math.random() < 0.5 ? t : off, BEAT * 1.3, 0.075, "sine", 2600);
      }
      later(() => {
        onBeat(true);
        later(() => onBeat(false), 130);
      }, Math.max(0, (t - ac.currentTime) * 1000));
      step++;
      next += BEAT;
    }
  };

  const volume = (v: number, speed: number) => {
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(v, ac.currentTime, speed);
  };
  const stopBand = () => {
    clearInterval(timer);
    beats.forEach(clearTimeout);
    beats.clear();
    onBeat(false);
  };

  return {
    play() {
      stopBand();
      void ac.resume();
      if (!record) {
        record = ac.createBufferSource();
        record.buffer = crackle;
        record.loop = true;
        record.connect(master);
        record.start();
      }
      step = 0;
      next = ac.currentTime + 0.7;
      volume(0.75, 0.25);
      schedule();
      timer = setInterval(schedule, 120);
    },
    /** Silence. */
    stop() {
      stopBand();
      volume(0, 0.12);
      record?.stop(ac.currentTime + 0.8);
      record = null;
    },
    /** «Дотик»: gets the sound ready for the rustle, without music. */
    quiet() {
      void ac.resume();
      volume(0.75, 0.05);
    },
    rustle(vol: number) {
      hit(ac.currentTime, 0.11, vol, 700 + Math.random() * 500);
    },
    dispose() {
      stopBand();
      void ac.close();
    },
  };
}
export type Jazz = ReturnType<typeof createJazz>;
