let audioContext: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext;
  if (!AudioCtx) return null;
  if (!audioContext) audioContext = new AudioCtx();
  if (audioContext.state === "suspended") void audioContext.resume();
  return audioContext;
}

function tone(
  frequency: number,
  offset: number,
  duration: number,
  type: OscillatorType,
  gainValue: number,
) {
  const ctx = context();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  const start = ctx.currentTime + offset;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.03);
}

export function playTick() {
  tone(880, 0, 0.06, "sine", 0.035);
}

export function playClockTick() {
  tone(740, 0, 0.05, "square", 0.02);
}

export function playLock() {
  tone(220, 0, 0.07, "triangle", 0.04);
  tone(330, 0.06, 0.09, "sine", 0.04);
}

export function playCorrect(streak: number) {
  tone(784, 0, 0.1, "sine", 0.06);
  tone(1046, 0.09, 0.18, "sine", 0.055);
  if (streak >= 3) tone(1318, 0.2, 0.22, "sine", 0.045);
}

export function playWrong() {
  tone(146, 0, 0.18, "sawtooth", 0.03);
  tone(98, 0.1, 0.28, "square", 0.025);
}

export function playFanfare() {
  tone(523, 0, 0.14, "sine", 0.05);
  tone(659, 0.12, 0.14, "sine", 0.05);
  tone(784, 0.24, 0.26, "sine", 0.05);
}

function noiseBurst(offset: number, duration: number, gainValue: number) {
  const ctx = context();
  if (!ctx) return;
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) data[index] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1400 + Math.random() * 900;
  filter.Q.value = 0.7;
  const gain = ctx.createGain();
  const start = ctx.currentTime + offset;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(start);
  source.stop(start + duration + 0.02);
}

export function playApplause() {
  for (let index = 0; index < 14; index += 1) {
    noiseBurst(index * 0.07, 0.16, 0.045);
  }
}
