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
  tone(880, 0, 0.08, "sine", 0.04);
}

export function playCorrect(streak: number) {
  tone(523.25, 0, 0.12, "sine", 0.06);
  tone(659.25, 0.1, 0.16, "sine", 0.06);
  if (streak >= 3) tone(783.99, 0.2, 0.2, "sine", 0.05);
}

export function playWrong() {
  tone(196, 0, 0.14, "triangle", 0.04);
  tone(155, 0.08, 0.16, "triangle", 0.035);
}

export function playFanfare() {
  tone(523.25, 0, 0.14, "sine", 0.05);
  tone(659.25, 0.12, 0.14, "sine", 0.05);
  tone(783.99, 0.24, 0.24, "sine", 0.05);
}
