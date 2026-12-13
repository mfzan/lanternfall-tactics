// LANTERNFALL TACTICS — tiny WebAudio synth: no audio files, every
// sound is an oscillator envelope. M toggles mute.
window.LF = window.LF || {};
LF.audio = { ctx: null, muted: false };
LF.beep = function (freq, dur, type, gain, slide) {
  if (LF.audio.muted) return;
  try {
    if (!LF.audio.ctx) LF.audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = LF.audio.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, ctx.currentTime + dur);
    g.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch (e) { /* audio is decoration; never break the game for it */ }
};
LF.sfx = function (name) {
  if (name === 'select') LF.beep(660, .09, 'sine', .05);
  else if (name === 'move') LF.beep(330, .14, 'triangle', .06, 440);
  else if (name === 'strike') { LF.beep(180, .18, 'sawtooth', .09, 70); LF.beep(920, .07, 'square', .04); }
  else if (name === 'rite') { LF.beep(523, .3, 'sine', .07); setTimeout(() => LF.beep(784, .35, 'sine', .07), 90); }
  else if (name === 'heal') LF.beep(587, .3, 'sine', .06, 880);
  else if (name === 'tide') LF.beep(120, .8, 'sine', .1, 60);
  else if (name === 'win') [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => LF.beep(f, .4, 'triangle', .08), i * 130));
  else if (name === 'lose') [392, 330, 262, 196].forEach((f, i) => setTimeout(() => LF.beep(f, .45, 'triangle', .08), i * 160));
  else if (name === 'buy') { LF.beep(988, .12, 'square', .05); setTimeout(() => LF.beep(1319, .18, 'square', .05), 80); }
  else if (name === 'error') LF.beep(140, .15, 'square', .05);
};
