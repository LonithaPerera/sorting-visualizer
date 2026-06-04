const COLORS = {
  default:   '#4a9eff',
  comparing: '#ffd700',
  swapping:  '#ff4757',
  sorted:    '#2ed573',
  pivot:     '#ff6b81',
};

// Radix Sort digit colors (0–9)
const DIGIT_COLORS = [
  '#4a9eff','#6c8fff','#a29bfe','#d980fa','#e84393',
  '#ff4757','#ff6348','#ffa502','#2ed573','#00d2d3',
];

const SPEEDS = [300, 120, 50, 15, 3];

let array = [];
let bars = [];
let isRunning = false;
let isStepMode = false;
let soundEnabled = true;
let stepResolve = null;
let comparisons = 0;
let swaps = 0;
let startTime = 0;
let timerInterval = null;

// ── Audio ─────────────────────────────────────────────────────
let audioCtx = null;

function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
}

function playNote(value, type = 'sine') {
  if (!soundEnabled || !audioCtx) return;
  const freq = 150 + (value / 100) * 750;
  const osc  = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.12);
}

// ── Timing ────────────────────────────────────────────────────
function getRawDelay() { return SPEEDS[parseInt(speedSlider.value) - 1]; }

function waitForNext() {
  if (isStepMode) return new Promise(r => { stepResolve = r; });
  return new Promise(r => setTimeout(r, getRawDelay()));
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

// ── Array generation ──────────────────────────────────────────
function generateArray() {
  const size   = parseInt(sizeSlider.value);
  const preset = document.getElementById('preset').value;

  if (preset === 'random') {
    array = Array.from({ length: size }, () => Math.floor(Math.random() * 88) + 12);
  } else if (preset === 'nearly') {
    array = Array.from({ length: size }, (_, i) => Math.round((i + 1) * 100 / size));
    for (let i = 0; i < Math.max(3, Math.floor(size * 0.08)); i++) {
      const a = Math.floor(Math.random() * size);
      const b = Math.floor(Math.random() * size);
      [array[a], array[b]] = [array[b], array[a]];
    }
  } else if (preset === 'reversed') {
    array = Array.from({ length: size }, (_, i) => Math.round(((size - i) * 100) / size));
  } else {
    const vals = [15, 30, 50, 70, 90];
    array = Array.from({ length: size }, () => vals[Math.floor(Math.random() * vals.length)]);
  }

  renderBars();
  resetStats();
}

function renderBars() {
  visualizer.innerHTML = '';
  bars = array.map(val => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = `${val}%`;
    bar.style.backgroundColor = COLORS.default;
    visualizer.appendChild(bar);
    return bar;
  });
}

function setBar(i, color) {
  if (!bars[i]) return;
  bars[i].style.backgroundColor = color;
  bars[i].style.height = `${array[i]}%`;
}

function resetStats() {
  comparisons = 0; swaps = 0;
  compEl.textContent = '0';
  swapsEl.textContent = '0';
  timeEl.textContent = '0.00s';
  clearInterval(timerInterval);
}

function updateStats() {
  compEl.textContent = comparisons.toLocaleString();
  swapsEl.textContent = swaps.toLocaleString();
}

function markAllSorted() {
  bars.forEach(b => { b.style.backgroundColor = COLORS.sorted; });
}

// ── Elements ──────────────────────────────────────────────────
const visualizer  = document.getElementById('visualizer');
const compEl      = document.getElementById('comparisons');
const swapsEl     = document.getElementById('swaps');
const timeEl      = document.getElementById('time');
const sizeSlider  = document.getElementById('size');
const sizeVal     = document.getElementById('size-val');
const speedSlider = document.getElementById('speed');
const speedVal    = document.getElementById('speed-val');
const algoSelect  = document.getElementById('algorithm');
const startBtn    = document.getElementById('start');
const randBtn     = document.getElementById('randomize');
const nextStepBtn = document.getElementById('nextStep');
const soundBtn    = document.getElementById('soundBtn');
const stepModeBtn = document.getElementById('stepModeBtn');

// ── Bubble Sort ───────────────────────────────────────────────
async function bubbleSort() {
  const n = array.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (!isRunning) return;
      comparisons++;
      setBar(j, COLORS.comparing); setBar(j + 1, COLORS.comparing);
      playNote(array[j]); updateStats();
      await waitForNext();
      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]]; swaps++;
        setBar(j, COLORS.swapping); setBar(j + 1, COLORS.swapping);
        playNote(array[j], 'square'); updateStats();
        await waitForNext();
      }
      setBar(j, COLORS.default); setBar(j + 1, COLORS.default);
    }
    setBar(n - 1 - i, COLORS.sorted);
  }
  setBar(0, COLORS.sorted);
}

// ── Insertion Sort ────────────────────────────────────────────
async function insertionSort() {
  const n = array.length;
  setBar(0, COLORS.sorted);
  for (let i = 1; i < n; i++) {
    if (!isRunning) return;
    const key = array[i]; let j = i - 1;
    setBar(i, COLORS.comparing); await waitForNext();
    while (j >= 0 && array[j] > key) {
      if (!isRunning) return;
      comparisons++; array[j + 1] = array[j]; swaps++;
      setBar(j + 1, COLORS.swapping); setBar(j, COLORS.comparing);
      playNote(array[j]); updateStats(); await waitForNext();
      setBar(j + 1, COLORS.sorted); j--;
    }
    array[j + 1] = key; setBar(j + 1, COLORS.sorted); updateStats();
  }
}

// ── Selection Sort ────────────────────────────────────────────
async function selectionSort() {
  const n = array.length;
  for (let i = 0; i < n - 1; i++) {
    if (!isRunning) return;
    let minIdx = i; setBar(i, COLORS.pivot);
    for (let j = i + 1; j < n; j++) {
      if (!isRunning) return;
      comparisons++; setBar(j, COLORS.comparing);
      playNote(array[j]); await waitForNext();
      if (array[j] < array[minIdx]) { if (minIdx !== i) setBar(minIdx, COLORS.default); minIdx = j; setBar(minIdx, COLORS.pivot); }
      else setBar(j, COLORS.default);
      updateStats();
    }
    if (minIdx !== i) { [array[i], array[minIdx]] = [array[minIdx], array[i]]; swaps++; setBar(minIdx, COLORS.swapping); setBar(i, COLORS.swapping); playNote(array[i], 'square'); updateStats(); await waitForNext(); setBar(minIdx, COLORS.default); }
    setBar(i, COLORS.sorted);
  }
  setBar(array.length - 1, COLORS.sorted);
}

// ── Merge Sort ────────────────────────────────────────────────
async function mergeSort() {
  await _ms(0, array.length - 1);
  if (isRunning) markAllSorted();
}
async function _ms(l, r) {
  if (!isRunning || l >= r) return;
  const m = (l + r) >> 1;
  await _ms(l, m); await _ms(m + 1, r); await _merge(l, m, r);
}
async function _merge(l, m, r) {
  const L = array.slice(l, m + 1), R = array.slice(m + 1, r + 1);
  let i = 0, j = 0, k = l;
  while (i < L.length && j < R.length) {
    if (!isRunning) return;
    comparisons++; setBar(k, COLORS.comparing); playNote(array[k]); await waitForNext();
    array[k] = L[i] <= R[j] ? L[i++] : (swaps++, R[j++]);
    setBar(k, COLORS.swapping); await sleep(getRawDelay() / 2); setBar(k, COLORS.default); k++; updateStats();
  }
  while (i < L.length) { if (!isRunning) return; array[k] = L[i++]; setBar(k, COLORS.swapping); await sleep(getRawDelay() / 2); setBar(k++, COLORS.default); }
  while (j < R.length) { if (!isRunning) return; array[k] = R[j++]; setBar(k, COLORS.swapping); await sleep(getRawDelay() / 2); setBar(k++, COLORS.default); }
}

// ── Quick Sort ────────────────────────────────────────────────
async function quickSort() {
  await _qs(0, array.length - 1);
  if (isRunning) markAllSorted();
}
async function _qs(lo, hi) {
  if (!isRunning || lo >= hi) return;
  const p = await _partition(lo, hi);
  await _qs(lo, p - 1); await _qs(p + 1, hi);
}
async function _partition(lo, hi) {
  const pivot = array[hi]; setBar(hi, COLORS.pivot); let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    if (!isRunning) return lo;
    comparisons++; setBar(j, COLORS.comparing); playNote(array[j]); await waitForNext();
    if (array[j] <= pivot) { i++; [array[i], array[j]] = [array[j], array[i]]; swaps++; setBar(i, COLORS.swapping); setBar(j, COLORS.swapping); playNote(array[i], 'square'); updateStats(); await waitForNext(); setBar(i, COLORS.default); }
    setBar(j, COLORS.default); updateStats();
  }
  [array[i + 1], array[hi]] = [array[hi], array[i + 1]]; setBar(hi, COLORS.default); setBar(i + 1, COLORS.sorted); await waitForNext();
  return i + 1;
}

// ── Heap Sort ─────────────────────────────────────────────────
async function heapSort() {
  const n = array.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) await heapify(n, i);
  for (let i = n - 1; i > 0; i--) {
    if (!isRunning) return;
    [array[0], array[i]] = [array[i], array[0]]; swaps++;
    setBar(0, COLORS.swapping); setBar(i, COLORS.sorted);
    playNote(array[i], 'square'); updateStats(); await waitForNext();
    setBar(0, COLORS.default); await heapify(i, 0);
  }
  setBar(0, COLORS.sorted);
}
async function heapify(n, i) {
  if (!isRunning) return;
  let largest = i, l = 2 * i + 1, r = 2 * i + 2;
  comparisons += 2;
  if (l < n && array[l] > array[largest]) largest = l;
  if (r < n && array[r] > array[largest]) largest = r;
  if (largest !== i) {
    [array[i], array[largest]] = [array[largest], array[i]]; swaps++;
    setBar(i, COLORS.comparing); setBar(largest, COLORS.swapping);
    playNote(array[i]); updateStats(); await waitForNext();
    setBar(i, COLORS.default); setBar(largest, COLORS.default);
    await heapify(n, largest);
  }
}

// ── Shell Sort ────────────────────────────────────────────────
async function shellSort() {
  const n = array.length;
  let gap = Math.floor(n / 2);
  while (gap > 0) {
    for (let i = gap; i < n; i++) {
      if (!isRunning) return;
      const temp = array[i]; let j = i;
      setBar(i, COLORS.pivot); playNote(array[i]); await waitForNext();
      while (j >= gap && array[j - gap] > temp) {
        if (!isRunning) return;
        comparisons++; array[j] = array[j - gap]; swaps++;
        setBar(j, COLORS.swapping); setBar(j - gap, COLORS.comparing);
        playNote(array[j], 'square'); updateStats(); await waitForNext();
        setBar(j, COLORS.default); j -= gap;
      }
      array[j] = temp; setBar(j, COLORS.default);
    }
    gap = Math.floor(gap / 2);
  }
  markAllSorted();
}

// ── Radix Sort ────────────────────────────────────────────────
async function radixSort() {
  const max = Math.max(...array);
  let exp = 1;
  while (Math.floor(max / exp) > 0) {
    await countingPassByDigit(exp);
    exp *= 10;
  }
  if (isRunning) markAllSorted();
}

async function countingPassByDigit(exp) {
  const n = array.length;
  const output = new Array(n);
  const count  = new Array(10).fill(0);

  // Color by current digit
  for (let i = 0; i < n; i++) {
    const d = Math.floor(array[i] / exp) % 10;
    setBar(i, DIGIT_COLORS[d]); comparisons++;
  }
  updateStats(); await sleep(getRawDelay() * 4);

  for (let i = 0; i < n; i++) count[Math.floor(array[i] / exp) % 10]++;
  for (let i = 1; i < 10; i++) count[i] += count[i - 1];
  for (let i = n - 1; i >= 0; i--) output[--count[Math.floor(array[i] / exp) % 10]] = array[i];

  for (let i = 0; i < n; i++) {
    if (!isRunning) return;
    array[i] = output[i];
    const d = Math.floor(array[i] / exp) % 10;
    setBar(i, DIGIT_COLORS[d]); swaps++;
    playNote(array[i]); updateStats(); await waitForNext();
  }
}

// ── Info ──────────────────────────────────────────────────────
const ALGO_INFO = {
  bubble:    { time: 'O(n²)',      space: 'O(1)',       stable: 'Yes', desc: 'Repeatedly compares adjacent elements and swaps them if out of order. Simple but O(n²).' },
  insertion: { time: 'O(n²)',      space: 'O(1)',       stable: 'Yes', desc: 'Builds a sorted portion one element at a time. Very fast on nearly-sorted data.' },
  selection: { time: 'O(n²)',      space: 'O(1)',       stable: 'No',  desc: 'Finds the minimum in each pass and moves it to the sorted front. Always n−1 swaps.' },
  merge:     { time: 'O(n log n)', space: 'O(n)',       stable: 'Yes', desc: 'Recursively divides the array in half, then merges sorted halves. Guaranteed fast.' },
  quick:     { time: 'O(n log n)', space: 'O(log n)',   stable: 'No',  desc: 'Picks a pivot, partitions smaller/larger around it, recurses. Very fast in practice.' },
  heap:      { time: 'O(n log n)', space: 'O(1)',       stable: 'No',  desc: 'Builds a max-heap, then repeatedly extracts the maximum. In-place and fast.' },
  shell:     { time: 'O(n log n)', space: 'O(1)',       stable: 'No',  desc: 'Generalised insertion sort that compares elements far apart, shrinking the gap each pass.' },
  radix:     { time: 'O(nk)',      space: 'O(n+k)',     stable: 'Yes', desc: 'Non-comparison sort — processes each digit place (ones, tens, …). Colors show current digit.' },
};
const ALGO_NAMES = { bubble:'Bubble Sort', insertion:'Insertion Sort', selection:'Selection Sort', merge:'Merge Sort', quick:'Quick Sort', heap:'Heap Sort', shell:'Shell Sort', radix:'Radix Sort' };

function updateAlgoInfo() {
  const key  = algoSelect.value;
  const info = ALGO_INFO[key];
  document.getElementById('algo-info').innerHTML = `
    <span class="algo-name">${ALGO_NAMES[key]}</span>
    <span class="badge">Time: ${info.time}</span>
    <span class="badge">Space: ${info.space}</span>
    <span class="badge">Stable: ${info.stable}</span>
    <p>${info.desc}</p>
  `;
}

// ── Events ────────────────────────────────────────────────────
randBtn.addEventListener('click', () => { if (!isRunning) { generateArray(); updateAlgoInfo(); } });

startBtn.addEventListener('click', async () => {
  if (isRunning) { isRunning = false; startBtn.textContent = 'Sort'; startBtn.classList.remove('stop'); randBtn.disabled = false; clearInterval(timerInterval); return; }
  initAudio();
  isRunning = true; startBtn.textContent = 'Stop'; startBtn.classList.add('stop'); randBtn.disabled = true;
  if (isStepMode) nextStepBtn.classList.remove('hidden');
  resetStats(); renderBars();
  startTime = Date.now();
  timerInterval = setInterval(() => { timeEl.textContent = ((Date.now() - startTime) / 1000).toFixed(2) + 's'; }, 50);

  const algos = { bubble:bubbleSort, insertion:insertionSort, selection:selectionSort, merge:mergeSort, quick:quickSort, heap:heapSort, shell:shellSort, radix:radixSort };
  await algos[algoSelect.value]();

  isRunning = false; startBtn.textContent = 'Sort'; startBtn.classList.remove('stop'); randBtn.disabled = false;
  nextStepBtn.classList.add('hidden'); clearInterval(timerInterval);
  timeEl.textContent = ((Date.now() - startTime) / 1000).toFixed(2) + 's';
});

nextStepBtn.addEventListener('click', () => { if (stepResolve) { stepResolve(); stepResolve = null; } });

soundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundBtn.classList.toggle('active', soundEnabled);
  soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
});

stepModeBtn.addEventListener('click', () => {
  isStepMode = !isStepMode;
  stepModeBtn.classList.toggle('active', isStepMode);
});

sizeSlider.addEventListener('input', e => { if (!isRunning) { sizeVal.textContent = e.target.value; generateArray(); } });
speedSlider.addEventListener('input', e => { const labels = ['Very Slow','Slow','Medium','Fast','Blazing']; speedVal.textContent = labels[e.target.value - 1]; });
algoSelect.addEventListener('change', () => { updateAlgoInfo(); if (!isRunning) generateArray(); });
document.getElementById('preset').addEventListener('change', () => { if (!isRunning) generateArray(); });

// ── Init ──────────────────────────────────────────────────────
generateArray();
updateAlgoInfo();
