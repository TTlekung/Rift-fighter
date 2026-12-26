// ===== ระบบเสียง 16-Bit Retro SFX =====
let audioCtx = null;
let sfxEnabled = true;

function initAudio() {
    if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
function toggleSfx() {
    sfxEnabled = !sfxEnabled;
    document.getElementById('sfx-btn').textContent = sfxEnabled ? 'SFX: ON' : 'SFX: OFF';
}
function playTone(type, fStart, fEnd, dur, vol = 0.12, delay = 0) {
    if (!sfxEnabled) return;
    initAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur);
}
const sfx = {
    shoot: (buff) => buff ? playTone('sawtooth', 420, 90, 0.16, 0.16) : playTone('square', 880, 220, 0.09, 0.09),
    dash: () => playTone('triangle', 520, 120, 0.12, 0.12),
    jump: () => playTone('square', 220, 560, 0.11, 0.08),
    buff: () => { playTone('square', 330, 660, 0.1, 0.1); playTone('square', 520, 1040, 0.15, 0.12, 0.08); },
    slash: () => { playTone('sawtooth', 950, 140, 0.11, 0.14); playTone('triangle', 320, 80, 0.14, 0.12); },
    hit: () => playTone('square', 180, 60, 0.08, 0.12),
    block: () => playTone('triangle', 1200, 750, 0.08, 0.12),
    cutin: () => { playTone('sawtooth', 180, 640, 0.25, 0.16); playTone('square', 360, 980, 0.35, 0.12, 0.12); },
    laser: () => { playTone('sawtooth', 160, 95, 0.75, 0.18); playTone('square', 520, 240, 0.75, 0.11); },
    ko: () => { playTone('sawtooth', 140, 38, 0.55, 0.24); playTone('square', 440, 110, 0.4, 0.14, 0.08); playTone('square', 220, 55, 0.5, 0.18, 0.2); }
};


