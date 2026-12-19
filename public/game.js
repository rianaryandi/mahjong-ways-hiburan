const TILES = [
  "green-dragon", "red-dragon", "white-dragon",
  "eight-char", "five-dots", "five-bamboo",
  "three-dots", "two-dots", "two-bamboo",
  "wild", "scatter"
];
const NORMAL_MULTS = [1, 2, 3, 5];
const FREE_MULTS = [2, 4, 6, 10];
const ROWS = 4, COLS = 5, BET = 100;
const MIN_BALANCE = 1000, MAX_BALANCE = 100000000, SCRIPT_TRIGGER_BALANCE = 12000;

function clampBalance(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 100000;
  return Math.min(MAX_BALANCE, Math.max(MIN_BALANCE, Math.round(num)));
}

let balance = clampBalance(localStorage.getItem("sim_mahjong_bal") ?? 100000);
let board = [];
let goldMask = new Set();
let isSpinning = false;
let autoPlay = false;
let turboMode = false;
let soundEnabled = true;
let freeSpinsLeft = 0;
let scriptTriggeredAt12k = false;

// State untuk alur tegang / comeback
let lossStreak = 0;
let spinCount = 0;

const screenEl = document.getElementById("screen");
const gridEl = document.getElementById("grid");
const balEl = document.getElementById("balance");
const winEl = document.getElementById("winTotal");
const winStripLabel = document.getElementById("winStripLabel");
const winStripAmount = document.getElementById("winStripAmount");
const multBar = document.getElementById("multBar");
const freeCounter = document.getElementById("freeCounter");
const freeLeftEl = document.getElementById("freeLeft");
const celebOverlay = document.getElementById("celebrationOverlay");
const celebTitle = document.getElementById("celebTitle");
const celebAmount = document.getElementById("celebAmount");
const freeSpinsModal = document.getElementById("freeSpinsModal");
const startFreeSpinsBtn = document.getElementById("startFreeSpinsBtn");

const spinBtn = document.getElementById("spinBtn");
const autoBtn = document.getElementById("autoBtn");
const turboBtn = document.getElementById("turboBtn");
const resetBtn = document.getElementById("resetBtn");
const soundBtn = document.getElementById("soundBtn");

const sleep = (ms) => new Promise((r) => setTimeout(r, turboMode ? Math.round(ms * 0.45) : ms));
const fmt = (n) => n.toLocaleString("id-ID");

const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
function playTone(freq, type = "triangle", dur = 0.12, vol = 0.06) {
  if (!soundEnabled || !AudioCtx) return;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === "suspended") audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(); osc.stop(audioCtx.currentTime + dur);
}

// Efek detak jantung tegang (heartbeat) sebelum comeback
async function playTensionHeartbeat() {
  for (let i = 0; i < 2; i++) {
    playTone(95, "sine", 0.11, 0.1);
    await sleep(160);
    playTone(80, "sine", 0.13, 0.08);
    await sleep(260);
  }
}

function randTile() { return TILES[Math.floor(Math.random() * TILES.length)]; }

function syncMultiplierStrip(stepIndex = 0) {
  const steps = freeSpinsLeft > 0 ? FREE_MULTS : NORMAL_MULTS;
  const active = steps[Math.min(stepIndex, steps.length - 1)];
  const nodes = multBar.querySelectorAll(".mult-node");
  nodes.forEach((el, idx) => {
    const val = steps[idx];
    el.dataset.m = String(val);
    el.textContent = `x${val}`;
    el.classList.toggle("active", val === active);
  });
  return active;
}

// Papan "nyaris dapat" untuk bikin tegang (kalah tipis / 2 scatter)
function buildNearMissBoard() {
  const pool = ["eight-char", "five-dots", "five-bamboo", "three-dots", "two-dots", "two-bamboo", "white-dragon", "green-dragon"];
  const counts = {};
  const next = [];
  for (let r = 0; r < ROWS; r++) {
    const row = [];
    for (let c = 0; c < COLS; c++) {
      let pick = pool[Math.floor(Math.random() * pool.length)];
      let tries = 0;
      while ((counts[pick] ?? 0) >= 3 && tries < 10) {
        pick = pool[Math.floor(Math.random() * pool.length)];
        tries++;
      }
      counts[pick] = (counts[pick] ?? 0) + 1;
      row.push(pick);
    }
    next.push(row);
  }
  // 2 Scatter menggoda di papan biar deg-degan
  next[0][1] = "scatter";
  next[2][3] = "scatter";
  goldMask = new Set([6, 12]);
  return next;
}

// Papan Comeback / Menang Besar
function buildBigWinBoard(withThreeScatters = false) {
  const next = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, randTile));
  const winTile = withThreeScatters ? "red-dragon" : (Math.random() < 0.5 ? "green-dragon" : "red-dragon");

  if (withThreeScatters) {
    [[0,0],[1,2],[2,4]].forEach(([r,c]) => next[r][c] = "scatter");
  }
  [[0,1],[0,2],[0,3],[1,1],[1,3],[2,1],[2,2]].forEach(([r,c]) => next[r][c] = winTile);
  next[1][0] = "wild";
  next[2][0] = "wild";
  goldMask = new Set([1, 2, 6, 7, 11, 12]);
  return next;
}

function renderBoard(dropSet = new Set()) {
  gridEl.innerHTML = "";
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const idx = r * COLS + c;
      const slug = board[r][c];
      const el = document.createElement("div");
      el.className = "tile";
      el.dataset.idx = String(idx);
      if (goldMask.has(idx)) el.classList.add("gold-frame");
      if (dropSet.has(idx)) {
        el.classList.add("dropping");
        el.style.animationDelay = `${c * 25}ms`;
      }
      const img = document.createElement("img");
      img.src = `/assets/tiles/${slug}.png`;
      img.alt = slug;
      img.onerror = () => {
        img.onerror = null;
        img.src = "data:image/svg+xml," + encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><rect width="128" height="128" rx="16" fill="#fef3c7"/><text x="64" y="72" font-size="18" text-anchor="middle" fill="#7c2d12" font-family="sans-serif">${slug}</text></svg>`
        );
      };
      el.appendChild(img);
      gridEl.appendChild(el);
    }
  }
}

function updateHUD(totalWin = 0, labelOverride = null) {
  balEl.textContent = fmt(balance);
  winEl.textContent = fmt(totalWin);
  winStripLabel.textContent = labelOverride ?? (totalWin > 0 ? "KEMENANGAN TOTAL" : "MENANG");
  winStripAmount.textContent = fmt(totalWin);
  freeCounter.hidden = freeSpinsLeft <= 0;
  freeLeftEl.textContent = String(freeSpinsLeft);
  localStorage.setItem("sim_mahjong_bal", String(balance));
}

async function showCelebration(title, amount) {
  celebTitle.textContent = title;
  celebAmount.textContent = "0";
  spawnCoinRain(amount >= 2500 ? 44 : 26);
  animateNumber(celebAmount, 0, amount, 720);
  celebOverlay.hidden = false;
  playTone(620, "triangle", 0.25, 0.08);
  await sleep(1150);
  celebOverlay.hidden = true;
}

function waitStartFreeSpins() {
  return new Promise((resolve) => {
    freeSpinsModal.hidden = false;
    const onClick = () => {
      startFreeSpinsBtn.removeEventListener("click", onClick);
      freeSpinsModal.hidden = true;
      resolve();
    };
    startFreeSpinsBtn.addEventListener("click", onClick);
  });
}

async function resolveCascades() {
  let step = 0;
  let totalWin = 0;
  while (true) {
    const counts = {};
    let wilds = 0;
    board.flat().forEach((t, i) => {
      if (!t) return;
      if (t === "wild") wilds++;
      else if (t !== "scatter") (counts[t] ??= []).push(i);
    });
    const hits = Object.entries(counts).filter(([, idxs]) => idxs.length >= 5);
    if (!hits.length) break;

    const mult = syncMultiplierStrip(step);
    const winIdxs = hits.flatMap(([, idxs]) => idxs);
    winIdxs.forEach((i) => gridEl.querySelector(`.tile[data-idx="${i}"]`)?.classList.add("winning"));
    playTone(440 + step * 95, "triangle", 0.16, 0.07);
    await sleep(320);

    let baseWin = wilds * 45;
    hits.forEach(([, idxs]) => { baseWin += idxs.length * 55; });
    const winStep = baseWin * mult;
    totalWin += winStep;

    winIdxs.forEach((i) => {
      const el = gridEl.querySelector(`.tile[data-idx="${i}"]`);
      if (el) { el.classList.remove("winning"); el.classList.add("exploding"); }
      board[Math.floor(i / COLS)][i % COLS] = null;
      if (goldMask.has(i)) board[Math.floor(i / COLS)][i % COLS] = "wild";
      goldMask.delete(i);
    });
    screenEl.classList.remove("shake"); void screenEl.offsetWidth; screenEl.classList.add("shake");
    await sleep(240);

    const dropSet = new Set();
    for (let c = 0; c < COLS; c++) {
      const col = [];
      for (let r = ROWS - 1; r >= 0; r--) if (board[r][c] !== null) col.push(board[r][c]);
      const missing = ROWS - col.length;
      for (let k = 0; k < missing; k++) col.push(randTile());
      for (let r = ROWS - 1; r >= 0; r--) {
        board[r][c] = col[ROWS - 1 - r];
        if (r < missing) dropSet.add(r * COLS + c);
      }
    }
    renderBoard(dropSet);
    playTone(170, "sine", 0.08, 0.06);
    updateHUD(totalWin, `COMBO x${mult}`);
    step++;
  }
  return totalWin;
}

async function runSpin() {
  if (isSpinning) return;
  isSpinning = true;
  spinBtn.disabled = true;
  spinCount++;

  const isFree = freeSpinsLeft > 0;
  const isScripted12k = !isFree && !scriptTriggeredAt12k && balance === SCRIPT_TRIGGER_BALANCE;

  if (!isFree) {
    if (balance < BET) balance = 100000;
    balance -= BET;
  } else {
    freeSpinsLeft--;
  }

  syncMultiplierStrip(0);
  updateHUD(0, "MENGUNDI...");

  // Alur dramatis: maksimal 2 kekalahan tipis (bikin tegang), putaran berikutnya WAJIB COMEBACK & MENANG BESAR
  let mode = "comeback";
  if (isScripted12k) {
    mode = "scatter12k";
  } else if (isFree) {
    mode = "freespin_win";
  } else if (lossStreak < 2 && Math.random() < 0.55) {
    mode = "tease_loss";
  }

  if (mode === "tease_loss") {
    lossStreak++;
    board = buildNearMissBoard();
    renderBoard(new Set(Array.from({ length: ROWS * COLS }, (_, i) => i)));
    playTone(165, "sine", 0.1, 0.06);
    await sleep(420);
    updateHUD(0, "NYARIS! 2 SCATTER...");
    await sleep(320);
  } else {
    if (lossStreak >= 2 || mode === "scatter12k") {
      updateHUD(0, "MOMEN PENENTUAN...");
      screenEl.classList.add("tension-pulse");
      await playTensionHeartbeat();
      screenEl.classList.remove("tension-pulse");
    }
    lossStreak = 0;
    board = buildBigWinBoard(mode === "scatter12k");
    renderBoard(new Set(Array.from({ length: ROWS * COLS }, (_, i) => i)));
    playTone(210, "sine", 0.1, 0.08);
    await sleep(380);
  }

  let totalWin = mode === "tease_loss" ? 0 : await resolveCascades();
  const scatterCount = board.flat().filter((t) => t === "scatter").length;

  if (scatterCount >= 3 && freeSpinsLeft === 0) {
    if (isScripted12k) scriptTriggeredAt12k = true;
    freeSpinsLeft = 10;
    updateHUD(totalWin, "3x SCATTER! +10 FREE SPIN");
    await waitStartFreeSpins();
  }

  if (totalWin > 0) {
    balance = clampBalance(balance + totalWin);
    updateHUD(totalWin, "KEMENANGAN TOTAL");
    if (totalWin >= 2500) await showCelebration("MENANG SUPER LUAR BIASA", totalWin);
    else if (totalWin >= 1200) await showCelebration("MENANG LUAR BIASA", totalWin);
    else if (totalWin >= 500) await showCelebration("MENANG BESAR", totalWin);
  }

  isSpinning = false;
  spinBtn.disabled = false;

  if (freeSpinsLeft > 0 || autoPlay) {
    await sleep(420);
    if (freeSpinsLeft > 0 || autoPlay) runSpin();
  }
}

spinBtn.addEventListener("click", runSpin);
autoBtn.addEventListener("click", () => {
  autoPlay = !autoPlay;
  autoBtn.classList.toggle("active", autoPlay);
  if (autoPlay && !isSpinning) runSpin();
});
turboBtn.addEventListener("click", () => {
  turboMode = !turboMode;
  turboBtn.classList.toggle("active", turboMode);
});
resetBtn.addEventListener("click", () => {
  autoPlay = false; freeSpinsLeft = 0; scriptTriggeredAt12k = false; lossStreak = 0;
  autoBtn.classList.remove("active");
  balance = 100000;
  board = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, randTile));
  syncMultiplierStrip(0);
  renderBoard(new Set(Array.from({ length: ROWS * COLS }, (_, i) => i)));
  updateHUD(0, "MENANG");
});
soundBtn.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundBtn.textContent = soundEnabled ? "🔊" : "🔇";
});

// Balance modal
const balanceBox = document.getElementById("balanceBox");
const balQuickBtn = document.getElementById("balQuickBtn");
const balanceModal = document.getElementById("balanceModal");
const closeModalBtn = document.getElementById("closeModalBtn");
const customBalanceInput = document.getElementById("customBalanceInput");
const setBalanceBtn = document.getElementById("setBalanceBtn");
const addBalanceBtn = document.getElementById("addBalanceBtn");

function openBalanceModal() {
  if (isSpinning) return;
  customBalanceInput.value = String(balance);
  balanceModal.hidden = false;
}
function closeBalanceModal() { balanceModal.hidden = true; }

balanceBox.addEventListener("click", openBalanceModal);
balQuickBtn.addEventListener("click", openBalanceModal);
closeModalBtn.addEventListener("click", closeBalanceModal);
balanceModal.addEventListener("click", (e) => { if (e.target === balanceModal) closeBalanceModal(); });

document.querySelectorAll(".preset-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const amt = clampBalance(btn.dataset.amt);
    balance = amt;
    if (amt === SCRIPT_TRIGGER_BALANCE) scriptTriggeredAt12k = false;
    lossStreak = 0;
    updateHUD(0, "MENANG");
    closeBalanceModal();
  });
});
setBalanceBtn.addEventListener("click", () => {
  balance = clampBalance(customBalanceInput.value);
  if (balance === SCRIPT_TRIGGER_BALANCE) scriptTriggeredAt12k = false;
  lossStreak = 0;
  updateHUD(0, "MENANG");
  closeBalanceModal();
});
addBalanceBtn.addEventListener("click", () => {
  const addVal = Number(customBalanceInput.value);
  if (!Number.isFinite(addVal) || addVal <= 0) return;
  balance = clampBalance(balance + addVal);
  updateHUD(0, "MENANG");
  closeBalanceModal();
});

board = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, randTile));
syncMultiplierStrip(0);
renderBoard();
updateHUD(0, "MENANG");


const coinRainEl = document.getElementById("coinRain");

function spawnCoinRain(count = 26) {
  if (!coinRainEl) return;
  for (let i = 0; i < count; i++) {
    const coin = document.createElement("span");
    coin.className = "coin-piece";
    coin.style.left = `${Math.random() * 94}%`;
    coin.style.setProperty("--dur", `${(0.95 + Math.random() * 0.85).toFixed(2)}s`);
    coin.style.animationDelay = `${(Math.random() * 0.45).toFixed(2)}s`;
    coinRainEl.appendChild(coin);
    setTimeout(() => coin.remove(), 2200);
  }
}

function animateNumber(el, fromVal, toVal, duration = 650) {
  if (!el) return;
  const start = performance.now();
  const diff = toVal - fromVal;
  function tick(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(Math.round(fromVal + diff * eased));
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
