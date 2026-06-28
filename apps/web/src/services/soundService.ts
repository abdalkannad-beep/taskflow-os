let audioContext: AudioContext | null = null;

function getContext() {
  audioContext ||= new AudioContext();
  return audioContext;
}

export async function unlockSound(): Promise<boolean> {
  try {
    const ctx = getContext();
    if (ctx.state === 'suspended') await ctx.resume();
    playTone('soft');
    return true;
  } catch {
    return false;
  }
}

export function playTone(kind: 'soft' | 'crystal' | 'urgent' = 'crystal') {
  try {
    const ctx = getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const freq = kind === 'urgent' ? 880 : kind === 'soft' ? 440 : 660;
    osc.frequency.value = freq;
    osc.type = kind === 'urgent' ? 'square' : 'sine';
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.52);
  } catch {}
}
