const SOUND_CUE_SPECS = {
  click: {
    cue: "click",
    frequenciesHz: [520, 780],
    durationSec: 0.065,
    gain: 0.04,
    wave: "sine"
  },
  hover: {
    cue: "hover",
    frequenciesHz: [660],
    durationSec: 0.032,
    gain: 0.016,
    wave: "triangle"
  },
  toggle: {
    cue: "toggle",
    frequenciesHz: [440, 620],
    durationSec: 0.075,
    gain: 0.036,
    wave: "sine"
  },
  success: {
    cue: "success",
    frequenciesHz: [523.25, 659.25, 783.99],
    durationSec: 0.19,
    gain: 0.045,
    wave: "sine"
  }
};
function getSoundCueSpec(cue) {
  return SOUND_CUE_SPECS[cue] ?? SOUND_CUE_SPECS.click;
}
let sharedAudioCtx = null;
let lastHoverPlayedAt = 0;
function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {
    });
  }
  return sharedAudioCtx;
}
function playUiSound(cue, enabled) {
  if (!enabled || typeof window === "undefined") return;
  if (cue === "hover") {
    const nowMs = performance.now();
    if (nowMs - lastHoverPlayedAt < 110) return;
    lastHoverPlayedAt = nowMs;
  }
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const spec = getSoundCueSpec(cue);
    const now = ctx.currentTime;
    spec.frequenciesHz.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const startAt = now + idx * 0.042;
      const stopAt = startAt + spec.durationSec;
      osc.type = spec.wave;
      osc.frequency.setValueAtTime(freq, startAt);
      if (cue === "click") {
        osc.frequency.exponentialRampToValueAtTime(freq * 1.12, stopAt);
      }
      gainNode.gain.setValueAtTime(1e-4, startAt);
      gainNode.gain.exponentialRampToValueAtTime(spec.gain, startAt + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(1e-4, stopAt);
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(stopAt + 0.015);
    });
  } catch {
  }
}
export {
  SOUND_CUE_SPECS,
  getSoundCueSpec,
  playUiSound
};
