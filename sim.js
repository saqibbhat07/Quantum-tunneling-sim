const canvas = document.getElementById("simCanvas");
const ctx = canvas.getContext("2d");

const energySlider = document.getElementById("energySlider");
const heightSlider = document.getElementById("heightSlider");
const widthSlider = document.getElementById("widthSlider");
const energyLabel = document.getElementById("energyLabel");
const heightLabel = document.getElementById("heightLabel");
const widthLabel = document.getElementById("widthLabel");
const reflVal = document.getElementById("reflVal");
const transVal = document.getElementById("transVal");
const resetBtn = document.getElementById("resetBtn");
const pauseBtn = document.getElementById("pauseBtn");

// Simulation grid parameters (natural units: hbar = 1, m = 1)
const N = 450;
const dt = 0.15;
const barrierCenter = Math.floor(N * 0.55);

let psiR = new Float64Array(N);
let psiI = new Float64Array(N);
let V = new Float64Array(N);
let paused = false;

function buildPotential() {
  const height = parseFloat(heightSlider.value);
  const width = parseInt(widthSlider.value, 10);
  const start = barrierCenter - Math.floor(width / 2);
  const end = barrierCenter + Math.floor(width / 2);

  V.fill(0);
  for (let i = start; i <= end; i++) {
    if (i >= 0 && i < N) V[i] = height;
  }
}

function initWavepacket() {
  buildPotential();
  const E = parseFloat(energySlider.value);
  const k0 = Math.sqrt(2 * E); // E = k^2 / 2
  const x0 = N * 0.25;
  const sigma = 18;

  let norm = 0;
  for (let i = 0; i < N; i++) {
    const dx = i - x0;
    const env = Math.exp(-(dx * dx) / (2 * sigma * sigma));
    psiR[i] = env * Math.cos(k0 * dx);
    psiI[i] = env * Math.sin(k0 * dx);
    norm += psiR[i] * psiR[i] + psiI[i] * psiI[i];
  }

  const invNorm = 1 / Math.sqrt(norm);
  for (let i = 0; i < N; i++) {
    psiR[i] *= invNorm;
    psiI[i] *= invNorm;
  }
}

// Visscher's staggered-time FDTD step
function step() {
  for (let i = 1; i < N - 1; i++) {
    const lapI = psiI[i + 1] - 2 * psiI[i] + psiI[i - 1];
    psiR[i] += -0.5 * dt * lapI + dt * V[i] * psiI[i];
  }
  for (let i = 1; i < N - 1; i++) {
    const lapR = psiR[i + 1] - 2 * psiR[i] + psiR[i - 1];
    psiI[i] += 0.5 * dt * lapR - dt * V[i] * psiR[i];
  }
}

function draw() {
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const baseline = h - 35;
  const scaleX = w / N;

  // Draw potential barrier
  const vScale = 800;
  ctx.fillStyle = "rgba(248, 81, 73, 0.25)";
  ctx.strokeStyle = "#f85149";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, baseline);
  for (let i = 0; i < N; i++) {
    ctx.lineTo(i * scaleX, baseline - V[i] * vScale);
  }
  ctx.lineTo(w, baseline);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Draw probability density |psi|^2 and compute R / T
  let leftProb = 0;
  let rightProb = 0;
  const pScale = 4200;

  ctx.fillStyle = "rgba(88, 166, 255, 0.25)";
  ctx.strokeStyle = "#58a6ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, baseline);

  for (let i = 0; i < N; i++) {
    const prob = psiR[i] * psiR[i] + psiI[i] * psiI[i];
    if (i < barrierCenter) leftProb += prob;
    else rightProb += prob;
    ctx.lineTo(i * scaleX, baseline - prob * pScale);
  }

  ctx.lineTo(w, baseline);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const total = leftProb + rightProb || 1;
  reflVal.textContent = ((leftProb / total) * 100).toFixed(1) + "%";
  transVal.textContent = ((rightProb / total) * 100).toFixed(1) + "%";
}

function loop() {
  if (!paused) {
    for (let s = 0; s < 6; s++) step();
  }
  draw();
  requestAnimationFrame(loop);
}

// Event listeners
energySlider.addEventListener("input", () => {
  energyLabel.textContent = parseFloat(energySlider.value).toFixed(2);
  initWavepacket();
});

heightSlider.addEventListener("input", () => {
  heightLabel.textContent = parseFloat(heightSlider.value).toFixed(2);
  buildPotential();
});

widthSlider.addEventListener("input", () => {
  widthLabel.textContent = widthSlider.value;
  buildPotential();
});

resetBtn.addEventListener("click", initWavepacket);
pauseBtn.addEventListener("click", () => {
  paused = !paused;
  pauseBtn.textContent = paused ? "Resume" : "Pause";
});

initWavepacket();
loop();
