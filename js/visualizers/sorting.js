const barsContainer = document.getElementById("barsContainer");
const generateBtn = document.getElementById("generateBtn");
const speedRange = document.getElementById("speedRange");
const bubbleSortBtn = document.getElementById("bubbleSortBtn");
const selectionSortBtn = document.getElementById("selectionSortBtn");
const insertionSortBtn = document.getElementById("insertionSortBtn");
const mergeSortBtn = document.getElementById("mergeSortBtn");
const quickSortBtn = document.getElementById("quickSortBtn");
const heapSortBtn = document.getElementById("heapSortBtn");
const stopBtn = document.getElementById("stopBtn");

let array = [];
let delay = 300;
let isSorting = false;
let isStopPressed = false;

stopBtn.addEventListener("click", () => {
  if (isSorting) {
    isStopPressed = true;
    toggleButtons(false);
  }
});

// Initialize array
function generateArray(size = 30) {
  if (isSorting) return;
  array = [];
  barsContainer.innerHTML = "";
  for (let i = 0; i < size; i++) {
    let value = Math.floor(Math.random() * 300) + 20;
    array.push(value);
    
    let bar = document.createElement("div");
    bar.classList.add("bar");
    bar.style.height = `${value}px`;
    
    let label = document.createElement("span");
    label.innerText = value;
    bar.appendChild(label);
    
    barsContainer.appendChild(bar);
  }
}

// Update speed
speedRange.addEventListener("input", () => {
  delay = 1010 - speedRange.value; // reverse slider logic
});

// Sleep function for animation
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Disable/Enable buttons
function toggleButtons(disabled) {
  generateBtn.disabled = disabled;
  bubbleSortBtn.disabled = disabled;
  selectionSortBtn.disabled = disabled;
  insertionSortBtn.disabled = disabled;
  mergeSortBtn.disabled = disabled;
  quickSortBtn.disabled = disabled;
  heapSortBtn.disabled = disabled;
  isSorting = disabled;
}

generateBtn.addEventListener("click", () => generateArray());

window.onload = () => generateArray();

// --- BUBBLE SORT ---
async function bubbleSort() {
  const bars = document.getElementsByClassName("bar");
  for (let i = 0; i < array.length - 1; i++) {
    for (let j = 0; j < array.length - i - 1; j++) {
      if (isStopPressed) return;
      bars[j].classList.add("comparing");
      bars[j + 1].classList.add("comparing");
      await sleep(delay);

      if (array[j] > array[j + 1]) {
        bars[j].classList.add("swapping");
        bars[j + 1].classList.add("swapping");
        
        let temp = array[j];
        array[j] = array[j + 1];
        array[j + 1] = temp;
        
        bars[j].style.height = `${array[j]}px`;
        bars[j].childNodes[0].innerText = array[j];
        bars[j + 1].style.height = `${array[j + 1]}px`;
        bars[j + 1].childNodes[0].innerText = array[j + 1];
        
        await sleep(delay);
        bars[j].classList.remove("swapping");
        bars[j + 1].classList.remove("swapping");
      }
      bars[j].classList.remove("comparing");
      bars[j + 1].classList.remove("comparing");
    }
    bars[array.length - 1 - i].classList.add("sorted");
  }
  bars[0].classList.add("sorted");
}

bubbleSortBtn.addEventListener("click", async () => {
  toggleButtons(true);
  await bubbleSort();
  toggleButtons(false);
});

// --- MERGE SORT ---
async function mergeSort(start, end) {
  if (isStopPressed) return;
  if (start >= end) return;
  const mid = start + Math.floor((end - start) / 2);
  await mergeSort(start, mid);
  await mergeSort(mid + 1, end);
  await merge(start, mid, end);
}

async function merge(start, mid, end) {
  const bars = document.getElementsByClassName("bar");
  let startVal = start;
  let midVal = mid + 1;

  if (array[mid] <= array[midVal]) return;

  while (startVal <= mid && midVal <= end) {
    if (isStopPressed) return;
    bars[startVal].classList.add("comparing");
    bars[midVal].classList.add("comparing");
    await sleep(delay);

    if (array[startVal] <= array[midVal]) {
       bars[startVal].classList.remove("comparing");
       bars[midVal].classList.remove("comparing");
       startVal++;
    } else {
      let value = array[midVal];
      let index = midVal;

      bars[midVal].classList.add("swapping");
      
      while (index !== startVal) {
        array[index] = array[index - 1];
        bars[index].style.height = `${array[index]}px`;
        bars[index].childNodes[0].innerText = array[index];
        index--;
      }
      array[startVal] = value;
      bars[startVal].style.height = `${value}px`;
      bars[startVal].childNodes[0].innerText = value;
      
      await sleep(delay);
      bars[startVal].classList.remove("comparing");
      bars[midVal].classList.remove("comparing");
      bars[startVal].classList.remove("swapping");
      
      startVal++;
      mid++;
      midVal++;
    }
  }
}

mergeSortBtn.addEventListener("click", async () => {
  toggleButtons(true);
  await mergeSort(0, array.length - 1);
  const bars = document.getElementsByClassName("bar");
  for (let i = 0; i < bars.length; i++) bars[i].classList.add("sorted");
  toggleButtons(false);
});

// --- QUICK SORT ---
async function quickSort(start, end) {
  if (isStopPressed) return;
  if (start >= end) {
    if (start === end) document.getElementsByClassName("bar")[start].classList.add("sorted");
    return;
  }
  let index = await partition(start, end);
  await quickSort(start, index - 1);
  await quickSort(index + 1, end);
}

async function partition(start, end) {
  const bars = document.getElementsByClassName("bar");
  let pivotValue = array[end];
  let pivotIndex = start;
  bars[end].classList.add("comparing"); // Pivot

  for (let i = start; i < end; i++) {
    if (isStopPressed) return;
    bars[i].classList.add("comparing");
    await sleep(delay);
    
    if (array[i] < pivotValue) {
      if (i !== pivotIndex) {
        let temp = array[i];
        array[i] = array[pivotIndex];
        array[pivotIndex] = temp;
        
        bars[i].style.height = `${array[i]}px`;
        bars[i].childNodes[0].innerText = array[i];
        bars[pivotIndex].style.height = `${array[pivotIndex]}px`;
        bars[pivotIndex].childNodes[0].innerText = array[pivotIndex];
      }
      bars[pivotIndex].classList.remove("comparing");
      pivotIndex++;
      if (pivotIndex !== i) bars[pivotIndex].classList.add("comparing");
    } else {
      bars[i].classList.remove("comparing");
    }
  }

  // Swap pivot to correct position
  let temp = array[pivotIndex];
  array[pivotIndex] = array[end];
  array[end] = temp;
  
  bars[end].style.height = `${array[end]}px`;
  bars[end].childNodes[0].innerText = array[end];
  bars[pivotIndex].style.height = `${array[pivotIndex]}px`;
  bars[pivotIndex].childNodes[0].innerText = array[pivotIndex];

  bars[end].classList.remove("comparing");
  bars[pivotIndex].classList.remove("comparing");
  bars[pivotIndex].classList.add("sorted");

  return pivotIndex;
}

quickSortBtn.addEventListener("click", async () => {
  toggleButtons(true);
  await quickSort(0, array.length - 1);
  toggleButtons(false);
});

// --- SELECTION SORT ---
async function selectionSort() {
  const bars = document.getElementsByClassName("bar");
  for (let i = 0; i < array.length; i++) {
    let minIdx = i;
    bars[minIdx].classList.add("comparing");
    for (let j = i + 1; j < array.length; j++) {
      if (isStopPressed) return;
      bars[j].classList.add("comparing");
      await sleep(delay);
      if (array[j] < array[minIdx]) {
        if (minIdx !== i) bars[minIdx].classList.remove("comparing");
        minIdx = j;
        bars[minIdx].classList.add("comparing");
      } else {
        bars[j].classList.remove("comparing");
      }
    }
    if (minIdx !== i) {
      bars[i].classList.add("swapping");
      bars[minIdx].classList.add("swapping");
      
      let temp = array[i];
      array[i] = array[minIdx];
      array[minIdx] = temp;
      
      bars[i].style.height = `${array[i]}px`;
      bars[i].childNodes[0].innerText = array[i];
      bars[minIdx].style.height = `${array[minIdx]}px`;
      bars[minIdx].childNodes[0].innerText = array[minIdx];
      
      await sleep(delay);
      bars[i].classList.remove("swapping");
      bars[minIdx].classList.remove("swapping");
    }
    bars[minIdx].classList.remove("comparing");
    bars[i].classList.add("sorted");
  }
}

selectionSortBtn.addEventListener("click", async () => {
  toggleButtons(true);
  await selectionSort();
  toggleButtons(false);
});

// --- INSERTION SORT ---
async function insertionSort() {
  const bars = document.getElementsByClassName("bar");
  for (let i = 1; i < array.length; i++) {
    let key = array[i];
    let j = i - 1;
    bars[i].classList.add("comparing");
    await sleep(delay);

    while (j >= 0 && array[j] > key) {
      if (isStopPressed) return;
      bars[j].classList.add("swapping");
      bars[j + 1].classList.add("swapping");

      array[j + 1] = array[j];
      bars[j + 1].style.height = `${array[j + 1]}px`;
      bars[j + 1].childNodes[0].innerText = array[j + 1];

      await sleep(delay);
      bars[j].classList.remove("swapping");
      bars[j + 1].classList.remove("swapping");
      j--;
    }
    array[j + 1] = key;
    bars[j + 1].style.height = `${key}px`;
    bars[j + 1].childNodes[0].innerText = key;
    
    bars[i].classList.remove("comparing");
    for (let k = 0; k <= i; k++) {
      bars[k].classList.add("sorted");
    }
  }
}

insertionSortBtn.addEventListener("click", async () => {
  toggleButtons(true);
  await insertionSort();
  toggleButtons(false);
});

// --- HEAP SORT ---
async function heapify(n, i) {
  if (isStopPressed) return;
  const bars = document.getElementsByClassName("bar");
  let largest = i;
  let l = 2 * i + 1;
  let r = 2 * i + 2;

  if (l < n && array[l] > array[largest]) largest = l;
  if (r < n && array[r] > array[largest]) largest = r;

  if (largest !== i) {
    bars[i].classList.add("swapping");
    bars[largest].classList.add("swapping");
    await sleep(delay);

    let temp = array[i];
    array[i] = array[largest];
    array[largest] = temp;
    
    bars[i].style.height = `${array[i]}px`;
    bars[i].childNodes[0].innerText = array[i];
    bars[largest].style.height = `${array[largest]}px`;
    bars[largest].childNodes[0].innerText = array[largest];
    
    await sleep(delay);
    bars[i].classList.remove("swapping");
    bars[largest].classList.remove("swapping");

    await heapify(n, largest);
  }
}

async function heapSort() {
  const bars = document.getElementsByClassName("bar");
  let n = array.length;

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    if (isStopPressed) return;
    await heapify(n, i);
  }

  for (let i = n - 1; i > 0; i--) {
    if (isStopPressed) return;
    bars[0].classList.add("comparing");
    bars[i].classList.add("comparing");
    await sleep(delay);

    let temp = array[0];
    array[0] = array[i];
    array[i] = temp;
    
    bars[0].style.height = `${array[0]}px`;
    bars[0].childNodes[0].innerText = array[0];
    bars[i].style.height = `${array[i]}px`;
    bars[i].childNodes[0].innerText = array[i];

    bars[0].classList.remove("comparing");
    bars[i].classList.remove("comparing");
    bars[i].classList.add("sorted");

    await heapify(i, 0);
  }
  bars[0].classList.add("sorted");
}

heapSortBtn.addEventListener("click", async () => {
  toggleButtons(true);
  await heapSort();
  toggleButtons(false);
});
