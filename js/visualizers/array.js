const arrayContainer = document.getElementById('arrayContainer');
const arrayInput = document.getElementById('arrayInput');
const insertBtn = document.getElementById('insertBtn');
const deleteBtn = document.getElementById('deleteBtn');
const randomizeBtn = document.getElementById('randomizeBtn');
const reverseBtn = document.getElementById('reverseBtn');
const maxBtn = document.getElementById('maxBtn');
const minBtn = document.getElementById('minBtn');
const clearBtn = document.getElementById('clearBtn');
const autoSortBtn = document.getElementById('autoSortBtn');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const stopBtn = document.getElementById('stopBtn');

let arr = [];
let isAnimating = false;
let isStopPressed = false;

stopBtn.addEventListener('click', () => {
  if (isAnimating) {
    isStopPressed = true;
    isAnimating = false;
  }
});

function renderArray(highlightIndices = {}) {
  arrayContainer.innerHTML = '';
  arr.forEach((num, idx) => {
    const el = document.createElement('div');
    el.classList.add('array-element');
    el.textContent = num;

    if (highlightIndices.target === idx) el.classList.add('target-glow');
    else if (highlightIndices.compare === idx) el.classList.add('compare-glow');

    arrayContainer.appendChild(el);
  });
}

function insert() {
  if (isAnimating) return;
  const val = parseInt(arrayInput.value);
  if (!isNaN(val)) {
    arr.push(val);
    renderArray();
    arrayInput.value = '';
    arrayInput.focus();
  }
}

insertBtn.addEventListener('click', insert);

arrayInput.addEventListener('keyup', (event) => {
  if (event.key === 'Enter') insert();
});

deleteBtn.addEventListener('click', () => {
  if (arr.length === 0 || isAnimating) return;
  const lastEl = arrayContainer.lastChild;
  lastEl.classList.add('removing');
  lastEl.addEventListener('animationend', () => {
    arr.pop();
    renderArray();
  }, { once: true });
});

function randomizeArray() {
  if (isAnimating) return;
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  renderArray();
}

randomizeBtn.addEventListener('click', () => {
  if (arr.length === 0 || isAnimating) return;
  randomizeArray();
});

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Reverse Array Animation
reverseBtn.addEventListener('click', async () => {
  if (arr.length <= 1 || isAnimating) return;
  isAnimating = true;

  let left = 0;
  let right = arr.length - 1;

  while (left < right) {
    if (isStopPressed) { isStopPressed = false; return; }
    renderArray({ target: left, compare: right });
    await sleep(400);

    let temp = arr[left];
    arr[left] = arr[right];
    arr[right] = temp;
    
    renderArray({ target: left, compare: right });
    await sleep(400);

    left++;
    right--;
  }

  renderArray();
  isAnimating = false;
});

// Find Max
maxBtn.addEventListener('click', async () => {
  if (arr.length === 0 || isAnimating) return;
  isAnimating = true;

  let maxIdx = 0;
  renderArray({ target: 0 });
  await sleep(400);

  for (let i = 1; i < arr.length; i++) {
    if (isStopPressed) { isStopPressed = false; return; }
    renderArray({ target: maxIdx, compare: i });
    await sleep(400);

    if (arr[i] > arr[maxIdx]) {
      maxIdx = i;
      renderArray({ target: maxIdx });
      await sleep(400);
    }
  }

  // Final highlight pulse
  renderArray();
  const els = document.getElementsByClassName('array-element');
  els[maxIdx].style.transform = "scale(1.2)";
  els[maxIdx].style.boxShadow = "0 0 25px rgba(241, 196, 15, 0.8)";
  els[maxIdx].style.backgroundColor = "rgba(241, 196, 15, 0.2)";
  els[maxIdx].style.borderColor = "var(--accent-yellow)";
  els[maxIdx].style.color = "var(--accent-yellow)";
  
  setTimeout(() => renderArray(), 1500);
  isAnimating = false;
});

// Find Min
minBtn.addEventListener('click', async () => {
  if (arr.length === 0 || isAnimating) return;
  isAnimating = true;

  let minIdx = 0;
  renderArray({ target: 0 });
  await sleep(400);

  for (let i = 1; i < arr.length; i++) {
    if (isStopPressed) { isStopPressed = false; return; }
    renderArray({ target: minIdx, compare: i });
    await sleep(400);

    if (arr[i] < arr[minIdx]) {
      minIdx = i;
      renderArray({ target: minIdx });
      await sleep(400);
    }
  }

  // Final highlight pulse
  renderArray();
  const els = document.getElementsByClassName('array-element');
  els[minIdx].style.transform = "scale(1.2)";
  els[minIdx].style.boxShadow = "0 0 25px rgba(46, 204, 113, 0.8)";
  els[minIdx].style.backgroundColor = "rgba(46, 204, 113, 0.2)";
  els[minIdx].style.borderColor = "var(--accent-green)";
  els[minIdx].style.color = "var(--accent-green)";
  
  setTimeout(() => renderArray(), 1500);
  isAnimating = false;
});

clearBtn.addEventListener('click', () => {
  if (isAnimating) return;
  arr = [];
  renderArray();
});

// --- Quick Sort for single button ---
async function quickSortAnimation(low, high) {
  if (isStopPressed) { isStopPressed = false; return; }
  if (low < high) {
    let pivotIndex = await partition(low, high);
    if (pivotIndex === -1) return;
    await quickSortAnimation(low, pivotIndex - 1);
    await quickSortAnimation(pivotIndex + 1, high);
  }
}

async function partition(low, high) {
  let pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (isStopPressed) return -1;
    renderArray({ target: j, compare: high });
    await sleep(400);
    if (arr[j] < pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      renderArray({ target: i, compare: j });
      await sleep(400);
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  renderArray();
  await sleep(400);
  return i + 1;
}

autoSortBtn.addEventListener('click', async () => {
  if (arr.length <= 1 || isAnimating) return;
  isAnimating = true;
  await quickSortAnimation(0, arr.length - 1);
  renderArray();
  isAnimating = false;
});

// --- Search (Linear) ---
searchBtn.addEventListener('click', async () => {
  const targetVal = parseInt(searchInput.value);
  if (isNaN(targetVal) || arr.length === 0 || isAnimating) return;
  isAnimating = true;

  let foundIdx = -1;
  for (let i = 0; i < arr.length; i++) {
    if (isStopPressed) { isStopPressed = false; return; }
    renderArray({ target: i });
    await sleep(400);

    if (arr[i] === targetVal) {
      foundIdx = i;
      break;
    }
  }

  renderArray();
  if (foundIdx !== -1) {
    const els = document.getElementsByClassName('array-element');
    els[foundIdx].style.transform = "scale(1.2)";
    els[foundIdx].style.boxShadow = "0 0 25px rgba(102, 252, 241, 0.8)";
    els[foundIdx].style.backgroundColor = "rgba(102, 252, 241, 0.2)";
    els[foundIdx].style.borderColor = "var(--accent-cyan)";
    
    setTimeout(() => renderArray(), 1500);
  } else {
    alert("Value not found in array.");
  }

  searchInput.value = '';
  isAnimating = false;
});

renderArray();
