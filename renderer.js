// ── Pocket Watch Renderer ──────────────────────────────

// DOM refs
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;
const cx = W / 2, cy = H / 2;
const R = 150; // watch face radius

const container = document.getElementById('container');
const clockDigital = document.getElementById('clockDigital');
const clockDate = document.getElementById('clockDate');
const countdownControls = document.getElementById('countdownControls');
const stopwatchControls = document.getElementById('stopwatchControls');
const clockControls = document.getElementById('clockControls');
const swDisplay = document.getElementById('swDisplay');
const lapList = document.getElementById('lapList');

// ── State ──────────────────────────────────────────────
let mode = 'clock'; // 'clock' | 'countdown' | 'stopwatch'
let animId;

// Countdown state
let cdTotalMs = 10000;    // total set time in ms
let cdRemainingMs = 10000;
let cdRunning = false;
let cdLastTick = 0;
let cdAlarmFlash = false;
let cdAlarmCount = 0;

// Stopwatch state
let swRunning = false;
let swElapsedMs = 0;
let swLastTick = 0;
let swLaps = [];
let swLapStart = 0;

// ── Window controls ────────────────────────────────────
document.getElementById('btnMin').addEventListener('click', () => {
  window.electronAPI.minimize();
});
document.getElementById('btnClose').addEventListener('click', () => {
  window.electronAPI.close();
});

// ── Tab switching ──────────────────────────────────────
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    mode = tab.dataset.mode;
    updateModeUI();
  });
});

function updateModeUI() {
  countdownControls.classList.toggle('hidden', mode !== 'countdown');
  stopwatchControls.classList.toggle('hidden', mode !== 'stopwatch');
  clockControls.classList.toggle('hidden', mode !== 'clock');
  clockDigital.classList.toggle('hidden', mode !== 'clock');
  clockDate.classList.toggle('hidden', mode !== 'clock');

  if (mode === 'countdown') {
    cdRunning = false;
    cdAlarmFlash = false;
    cdAlarmCount = 0;
    container.classList.remove('alarm');
    readCountdownInputs();
    updateCountdownButtons();
  }
  if (mode === 'stopwatch') {
    updateStopwatchButtons();
  }
}

// ── Helpers ────────────────────────────────────────────
function formatHMS(ms) {
  const neg = ms < 0; ms = Math.abs(ms);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${neg?'-':''}${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function formatHMSms(ms) {
  const neg = ms < 0; ms = Math.abs(ms);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const cs = Math.floor((ms % 1000) / 10);
  return `${neg?'-':''}${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(cs).padStart(2,'0')}`;
}

// ── Drawing ────────────────────────────────────────────
function drawWatchFace() {
  ctx.clearRect(0, 0, W, H);

  // Outer glow
  const glowGrad = ctx.createRadialGradient(cx, cy, R - 18, cx, cy, R + 14);
  glowGrad.addColorStop(0, 'rgba(212,168,83,0.5)');
  glowGrad.addColorStop(0.6, 'rgba(184,134,11,0.25)');
  glowGrad.addColorStop(1, 'rgba(212,168,83,0)');
  ctx.beginPath();
  ctx.arc(cx, cy, R + 14, 0, Math.PI * 2);
  ctx.fillStyle = glowGrad;
  ctx.fill();

  // Outer case — dark gold ring
  ctx.beginPath();
  ctx.arc(cx, cy, R + 4, 0, Math.PI * 2);
  const caseGrad = ctx.createRadialGradient(cx - 30, cy - 30, R - 40, cx, cy, R + 8);
  caseGrad.addColorStop(0, '#3a2a0a');
  caseGrad.addColorStop(0.5, '#5a4a1a');
  caseGrad.addColorStop(0.85, '#2a1a05');
  caseGrad.addColorStop(1, '#1a0f00');
  ctx.fillStyle = caseGrad;
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner gold bezel
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  const bezelGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  bezelGrad.addColorStop(0, '#d4a853');
  bezelGrad.addColorStop(0.3, '#f0c060');
  bezelGrad.addColorStop(0.5, '#b8860b');
  bezelGrad.addColorStop(0.7, '#f0c060');
  bezelGrad.addColorStop(1, '#8b6914');
  ctx.strokeStyle = bezelGrad;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Second inner ring
  ctx.beginPath();
  ctx.arc(cx, cy, R - 6, 0, Math.PI * 2);
  ctx.strokeStyle = '#b8860b55';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Face background
  const faceGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, R - 8);
  faceGrad.addColorStop(0, '#1a1a18');
  faceGrad.addColorStop(0.7, '#0f0f0d');
  faceGrad.addColorStop(1, '#0a0a08');
  ctx.beginPath();
  ctx.arc(cx, cy, R - 7, 0, Math.PI * 2);
  ctx.fillStyle = faceGrad;
  ctx.fill();

  // Decorative inner pattern (guilloche-like concentric circles)
  for (let i = 0; i < 8; i++) {
    const rr = 35 + i * 14;
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(212,168,83,${0.04 - i * 0.003})`;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }

  // Sub-dial at bottom (small seconds sub-dial)
  const subR = 22;
  const subY = cy + 62;
  ctx.beginPath();
  ctx.arc(cx, subY, subR + 2, 0, Math.PI * 2);
  ctx.strokeStyle = '#d4a85344';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, subY, subR, 0, Math.PI * 2);
  ctx.fillStyle = '#0a0a08';
  ctx.fill();
  ctx.strokeStyle = '#d4a85333';
  ctx.lineWidth = 0.5;
  ctx.stroke();
  // Sub-dial tick marks
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 - 90) * Math.PI / 180;
    const len = i % 3 === 0 ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + (subR - 2) * Math.cos(a), subY + (subR - 2) * Math.sin(a));
    ctx.lineTo(cx + (subR - 2 - len) * Math.cos(a), subY + (subR - 2 - len) * Math.sin(a));
    ctx.strokeStyle = '#d4a85388';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Hour tick marks + Roman numerals
  const romanNumerals = ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  const tickOuter = R - 12;
  const tickInnerMajor = R - 32;
  const tickInnerMinor = R - 20;
  const numeralR = R - 48;

  for (let i = 0; i < 60; i++) {
    const a = (i * 6 - 90) * Math.PI / 180;
    const isHour = i % 5 === 0;
    const outer = tickOuter;
    const inner = isHour ? tickInnerMajor : tickInnerMinor;

    ctx.beginPath();
    ctx.moveTo(cx + outer * Math.cos(a), cy + outer * Math.sin(a));
    ctx.lineTo(cx + inner * Math.cos(a), cy + inner * Math.sin(a));
    ctx.strokeStyle = isHour ? '#d4a853cc' : '#d4a85355';
    ctx.lineWidth = isHour ? 2.5 : 1;
    ctx.stroke();

    // Roman numerals
    if (isHour) {
      const nx = cx + numeralR * Math.cos(a);
      const ny = cy + numeralR * Math.sin(a);
      ctx.fillStyle = '#f0c060';
      ctx.font = 'bold 15px "Times New Roman", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#d4a85388';
      ctx.shadowBlur = 3;
      ctx.fillText(romanNumerals[i / 5], nx, ny);
      ctx.shadowBlur = 0;
    }
  }

  // Brand text
  ctx.fillStyle = '#d4a85344';
  ctx.font = 'italic 8px "Times New Roman", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('POCKET WATCH', cx, cy - 72);
}

function drawHand(angle, length, width, color, shadowColor, isSecond = false) {
  ctx.save();
  ctx.beginPath();
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.shadowColor = shadowColor;
  ctx.shadowBlur = isSecond ? 4 : 6;

  const tipX = cx + length * Math.cos(angle);
  const tipY = cy + length * Math.sin(angle);
  const tailLen = length * 0.18;

  ctx.moveTo(cx - tailLen * Math.cos(angle), cy - tailLen * Math.sin(angle));
  ctx.lineTo(tipX, tipY);
  ctx.lineCap = 'round';
  ctx.stroke();

  // Counterweight tail
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - tailLen * Math.cos(angle), cy - tailLen * Math.sin(angle));
  ctx.lineWidth = width * 1.5;
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawCenterCap() {
  // Center gold cap
  const capGrad = ctx.createRadialGradient(cx - 1, cy - 1, 0, cx, cy, 8);
  capGrad.addColorStop(0, '#f0c060');
  capGrad.addColorStop(0.4, '#d4a853');
  capGrad.addColorStop(1, '#8b6914');
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.fillStyle = capGrad;
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Inner dot
  ctx.beginPath();
  ctx.arc(cx, cy, 2, 0, Math.PI * 2);
  ctx.fillStyle = '#1a1a1a';
  ctx.fill();
}

// ── Draw Clock ─────────────────────────────────────────
function drawClockHands(now) {
  const h = now.getHours() % 12;
  const m = now.getMinutes();
  const s = now.getSeconds();
  const ms = now.getMilliseconds();

  // Smooth angles
  const secAngle = ((s + ms / 1000) * 6 - 90) * Math.PI / 180;
  const minAngle = ((m + s / 60) * 6 - 90) * Math.PI / 180;
  const hourAngle = ((h + m / 60 + s / 3600) * 30 - 90) * Math.PI / 180;

  drawHand(hourAngle, R * 0.50, 4.5, '#f0c060', '#d4a85388');
  drawHand(minAngle, R * 0.68, 3, '#d4a853', '#b8860b88');
  drawHand(secAngle, R * 0.75, 1.2, '#e8a0a0', '#ff666688', true);

  // Sub-dial seconds hand
  const subY = cy + 62;
  const subRA = ((s + ms / 1000) * 6 - 90) * Math.PI / 180;
  ctx.beginPath();
  ctx.moveTo(cx, subY);
  ctx.lineTo(cx + 16 * Math.cos(subRA), subY + 16 * Math.sin(subRA));
  ctx.strokeStyle = '#d4a85388';
  ctx.lineWidth = 0.8;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// ── Draw Countdown ─────────────────────────────────────
function drawCountdownProgress() {
  const fraction = cdTotalMs > 0 ? cdRemainingMs / cdTotalMs : 0;

  // Progress arc
  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + (2 * Math.PI * fraction);
  const arcR = R - 55;

  // Background arc
  ctx.beginPath();
  ctx.arc(cx, cy, arcR, 0, Math.PI * 2);
  ctx.strokeStyle = '#d4a85311';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Progress arc
  if (fraction > 0) {
    const hueColor = fraction > 0.15 ? '#d4a853' : '#ff4444';
    const glowColor = fraction > 0.15 ? '#d4a85344' : '#ff444444';

    ctx.beginPath();
    ctx.arc(cx, cy, arcR, startAngle, endAngle);
    ctx.strokeStyle = hueColor;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // End dot
    const dotX = cx + arcR * Math.cos(endAngle);
    const dotY = cy + arcR * Math.sin(endAngle);
    ctx.beginPath();
    ctx.arc(dotX, dotY, 4, 0, Math.PI * 2);
    ctx.fillStyle = hueColor;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Center countdown text
  ctx.fillStyle = '#f0c060';
  ctx.font = 'bold 28px "Times New Roman", Georgia, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#d4a85344';
  ctx.shadowBlur = 6;
  ctx.fillText(formatHMS(cdRemainingMs), cx, cy + 14);
  ctx.shadowBlur = 0;

  // Label
  ctx.fillStyle = '#d4a85366';
  ctx.font = 'italic 10px "Times New Roman", Georgia, serif';
  ctx.fillText('COUNTDOWN 倒计时', cx, cy - 80);
}

// ── Draw Stopwatch ─────────────────────────────────────
function drawStopwatchProgress() {
  const totalSec = swElapsedMs / 1000;
  const secAngle = ((totalSec % 60) * 6 - 90) * Math.PI / 180;
  const minAngle = (((totalSec / 60) % 60) * 6 - 90) * Math.PI / 180;

  // Thin red second hand
  drawHand(secAngle, R * 0.72, 1, '#e8a0a0', '#ff666688', true);
  // Minute counter hand
  drawHand(minAngle, R * 0.52, 2.5, '#d4a853', '#b8860b88');

  // Elapsed arc
  const arcR = R - 55;
  const startAngle = -Math.PI / 2;
  const elapsed60 = (totalSec % 60) / 60;
  const endAngle = startAngle + (2 * Math.PI * elapsed60);

  ctx.beginPath();
  ctx.arc(cx, cy, arcR, 0, Math.PI * 2);
  ctx.strokeStyle = '#d4a85311';
  ctx.lineWidth = 6;
  ctx.stroke();

  if (elapsed60 > 0.001) {
    ctx.beginPath();
    ctx.arc(cx, cy, arcR, startAngle, endAngle);
    ctx.strokeStyle = '#2196f3';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#2196f344';
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  // Center text
  ctx.fillStyle = '#f0c060';
  ctx.font = 'bold 20px "Times New Roman", Georgia, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(formatHMS(swElapsedMs), cx, cy + 18);
  ctx.shadowBlur = 0;

  // Label
  ctx.fillStyle = '#d4a85366';
  ctx.font = 'italic 10px "Times New Roman", Georgia, serif';
  ctx.fillText('STOPWATCH 计时', cx, cy - 80);

  // Lap markers on arc
  if (swLaps.length > 0 && swLaps.length <= 20) {
    for (const lap of swLaps) {
      const lapSec = (lap.cumulativeMs / 1000) % 60;
      const la = -Math.PI / 2 + (lapSec / 60) * 2 * Math.PI;
      const lx = cx + (arcR) * Math.cos(la);
      const ly = cy + (arcR) * Math.sin(la);
      ctx.beginPath();
      ctx.arc(lx, ly, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#2196f3aa';
      ctx.fill();
    }
  }
}

// ── Main render loop ───────────────────────────────────
function render(timestamp) {
  drawWatchFace();

  const now = new Date();

  if (mode === 'clock') {
    drawClockHands(now);
    drawCenterCap();
    clockDigital.textContent = now.toLocaleTimeString('zh-CN', { hour12: false });
    clockDate.textContent = now.toLocaleDateString('zh-CN', {
      year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
    });
  }

  else if (mode === 'countdown') {
    // Update countdown
    if (cdRunning && cdAlarmCount === 0) {
      const dt = timestamp - cdLastTick;
      if (dt >= 50) {
        cdRemainingMs -= dt;
        cdLastTick = timestamp;
        if (cdRemainingMs <= 0) {
          cdRemainingMs = 0;
          cdRunning = false;
          cdAlarmCount = 12; // flash 6 times (12 half-cycles)
          cdAlarmFlash = true;
          container.classList.add('alarm');
          updateCountdownButtons();
          // Audio beep — try to play a short beep
          try {
            const ac = new AudioContext();
            const osc = ac.createOscillator();
            const gain = ac.createGain();
            osc.connect(gain); gain.connect(ac.destination);
            osc.frequency.value = 880;
            osc.type = 'sine';
            gain.gain.value = 0.3;
            osc.start();
            gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.4);
            osc.stop(ac.currentTime + 0.4);
          } catch(e) {}
        }
      }
    }

    // Alarm flash
    if (cdAlarmCount > 0) {
      cdAlarmFlash = !cdAlarmFlash;
      cdAlarmCount--;
      if (cdAlarmCount === 0) {
        container.classList.remove('alarm');
        updateCountdownButtons();
      }
    }

    drawCenterCap();
    drawCountdownProgress();
  }

  else if (mode === 'stopwatch') {
    // Update stopwatch
    if (swRunning) {
      const dt = timestamp - swLastTick;
      if (dt >= 20) {
        swElapsedMs += dt;
        swLastTick = timestamp;
        swDisplay.textContent = formatHMSms(swElapsedMs);
      }
    }

    drawCenterCap();
    drawStopwatchProgress();
  }

  animId = requestAnimationFrame(render);
}

// ── Countdown Logic ────────────────────────────────────
function readCountdownInputs() {
  const h = Math.max(0, parseInt(document.getElementById('cdH').value) || 0);
  const m = Math.max(0, Math.min(59, parseInt(document.getElementById('cdM').value) || 0));
  const s = Math.max(0, Math.min(59, parseInt(document.getElementById('cdS').value) || 0));
  cdTotalMs = (h * 3600 + m * 60 + s) * 1000;
  if (cdTotalMs === 0) cdTotalMs = 10000; // minimum 10s
  cdRemainingMs = cdTotalMs;
}

function updateCountdownInputs() {
  const h = Math.floor(cdRemainingMs / 3600000);
  const m = Math.floor((cdRemainingMs % 3600000) / 60000);
  const s = Math.floor((cdRemainingMs % 60000) / 1000);
  document.getElementById('cdH').value = String(h).padStart(2, '0');
  document.getElementById('cdM').value = String(m).padStart(2, '0');
  document.getElementById('cdS').value = String(s).padStart(2, '0');
}

function updateCountdownButtons() {
  const startBtn = document.getElementById('cdStart');
  const pauseBtn = document.getElementById('cdPause');
  const isZero = cdRemainingMs <= 0;
  startBtn.disabled = cdRunning || isZero;
  pauseBtn.disabled = !cdRunning;
}

document.getElementById('cdStart').addEventListener('click', () => {
  if (cdRemainingMs <= 0) return;
  cdRunning = true;
  cdLastTick = performance.now();
  cdAlarmCount = 0;
  cdAlarmFlash = false;
  container.classList.remove('alarm');
  updateCountdownButtons();
});

document.getElementById('cdPause').addEventListener('click', () => {
  cdRunning = false;
  updateCountdownButtons();
});

document.getElementById('cdReset').addEventListener('click', () => {
  cdRunning = false;
  cdAlarmCount = 0;
  cdAlarmFlash = false;
  container.classList.remove('alarm');
  readCountdownInputs();
  cdRemainingMs = cdTotalMs;
  updateCountdownInputs();
  updateCountdownButtons();
});

// Countdown input changes
['cdH','cdM','cdS'].forEach(id => {
  document.getElementById(id).addEventListener('input', () => {
    if (!cdRunning) {
      readCountdownInputs();
      cdRemainingMs = cdTotalMs;
      updateCountdownInputs();
    }
  });
});

// Preset buttons
document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    cdRunning = false;
    cdAlarmCount = 0;
    cdAlarmFlash = false;
    container.classList.remove('alarm');
    const sec = parseInt(btn.dataset.s);
    cdTotalMs = sec * 1000;
    cdRemainingMs = cdTotalMs;
    updateCountdownInputs();
    updateCountdownButtons();
  });
});

// ── Stopwatch Logic ────────────────────────────────────
function updateStopwatchButtons() {
  document.getElementById('swStart').disabled = swRunning;
  document.getElementById('swPause').disabled = !swRunning;
  document.getElementById('swLap').disabled = !swRunning;
}

document.getElementById('swStart').addEventListener('click', () => {
  swRunning = true;
  swLastTick = performance.now();
  if (swElapsedMs === 0) swLapStart = 0;
  updateStopwatchButtons();
});

document.getElementById('swPause').addEventListener('click', () => {
  swRunning = false;
  updateStopwatchButtons();
});

document.getElementById('swReset').addEventListener('click', () => {
  swRunning = false;
  swElapsedMs = 0;
  swLaps = [];
  swLapStart = 0;
  swDisplay.textContent = '00:00:00.00';
  lapList.innerHTML = '';
  updateStopwatchButtons();
});

document.getElementById('swLap').addEventListener('click', () => {
  const lapTime = swElapsedMs - swLapStart;
  swLaps.push({
    index: swLaps.length + 1,
    lapMs: lapTime,
    cumulativeMs: swElapsedMs,
  });
  swLapStart = swElapsedMs;

  // Update lap list UI
  lapList.innerHTML = swLaps.map(l => `
    <div class="lap-item">
      <span>#${l.index}</span>
      <span>${formatHMSms(l.lapMs)}</span>
      <span>${formatHMSms(l.cumulativeMs)}</span>
    </div>
  `).reverse().join('');
  lapList.scrollTop = 0;
});

// ── Start ──────────────────────────────────────────────
updateModeUI();
updateCountdownInputs();
updateCountdownButtons();
requestAnimationFrame(render);
