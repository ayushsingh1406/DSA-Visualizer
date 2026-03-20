const heapContainer = document.getElementById("heapContainer");
const nodeInput = document.getElementById("nodeInput");
const insertBtn = document.getElementById("insertBtn");
const extractBtn = document.getElementById("extractBtn");
const heapTypeSelect = document.getElementById("heapType");
const clearHeapBtn = document.getElementById("clearHeapBtn");
const stopBtn = document.getElementById("stopBtn");

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

let isAnimating = false;
let isStopPressed = false;

stopBtn.addEventListener("click", () => {
  if (isAnimating) {
    isStopPressed = true;
    isAnimating = false;
  }
});

class Heap {
  constructor(type = "min") {
    this.type = type;
    this.data = [];
  }

  compare(a, b) {
    return this.type === "min" ? a < b : a > b;
  }

  async insert(value) {
    this.data.push(value);
    await this.heapifyUp();
  }

  async extractRoot() {
    if (this.data.length === 0) return null;
    const root = this.data[0];
    const end = this.data.pop();
    if (this.data.length > 0) {
      this.data[0] = end;
      await this.heapifyDown();
    }
    return root;
  }

  async heapifyUp() {
    let idx = this.data.length - 1;
    while (idx > 0) {
      if (isStopPressed) { isStopPressed = false; return; }
      let parentIdx = Math.floor((idx - 1) / 2);
      renderHeap({ active: idx, compare: parentIdx });
      await sleep(600);

      if (this.compare(this.data[idx], this.data[parentIdx])) {
        let temp = this.data[idx];
        this.data[idx] = this.data[parentIdx];
        this.data[parentIdx] = temp;
        idx = parentIdx;
      } else {
        break;
      }
    }
    renderHeap();
  }

  async heapifyDown() {
    let idx = 0;
    while (true) {
      if (isStopPressed) { isStopPressed = false; return; }
      let left = 2 * idx + 1;
      let right = 2 * idx + 2;
      let smallest = idx;

      renderHeap({ active: idx, compare: left });
      if (left < this.data.length && this.compare(this.data[left], this.data[smallest])) {
        smallest = left;
      }

      if (right < this.data.length) {
        renderHeap({ active: smallest, compare: right });
        if (this.compare(this.data[right], this.data[smallest])) {
          smallest = right;
        }
      }

      if (smallest !== idx) {
        renderHeap({ active: idx, compare: smallest });
        await sleep(600);

        let temp = this.data[idx];
        this.data[idx] = this.data[smallest];
        this.data[smallest] = temp;
        idx = smallest;
      } else {
        break;
      }
    }
    renderHeap();
  }
}

const heap = new Heap(heapTypeSelect.value);

function renderHeap(highlights = {}) {
  heapContainer.innerHTML = "";
  const n = heap.data.length;
  if (n === 0) {
    heapContainer.textContent = "Heap is empty. Insert elements!";
    return;
  }

  const containerWidth = heapContainer.clientWidth || 800;
  const levelHeight = 80;
  const nodeRadius = 25;

  let positions = [];
  for (let i = 0; i < n; i++) {
    let level = Math.floor(Math.log2(i + 1));
    let levelWidth = Math.pow(2, level);
    let posInLevel = i - (levelWidth - 1);
    let gap = containerWidth / (levelWidth + 1);
    let x = gap * (posInLevel + 1);
    let y = level * levelHeight + nodeRadius + 10;
    positions.push({ x, y });
  }

  for (let i = 0; i < n; i++) {
    let leftIdx = 2 * i + 1;
    let rightIdx = 2 * i + 2;
    if (leftIdx < n) drawEdge(positions[i], positions[leftIdx]);
    if (rightIdx < n) drawEdge(positions[i], positions[rightIdx]);
  }

  for (let i = 0; i < n; i++) {
    const nodeDiv = document.createElement("div");
    nodeDiv.className = "node";
    nodeDiv.textContent = heap.data[i];
    nodeDiv.style.left = positions[i].x + "px";
    nodeDiv.style.top = positions[i].y + "px";

    if (highlights.active === i) nodeDiv.classList.add("active");
    if (highlights.compare === i) nodeDiv.classList.add("compare");

    heapContainer.appendChild(nodeDiv);
  }
}

function drawEdge(start, end) {
  const edge = document.createElement("div");
  edge.className = "edge";
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  edge.style.width = length + "px";
  edge.style.left = start.x + "px";
  edge.style.top = start.y + "px";
  edge.style.transform = `rotate(${angle}deg)`;
  heapContainer.appendChild(edge);
}

insertBtn.addEventListener("click", async () => {
  if (isAnimating) return;
  const val = parseInt(nodeInput.value);
  if (isNaN(val)) return alert("Please enter a valid number");
  
  isAnimating = true;
  await heap.insert(val);
  isAnimating = false;
  nodeInput.value = "";
  nodeInput.focus();
});

extractBtn.addEventListener("click", async () => {
  if (isAnimating || heap.data.length === 0) return alert("Heap is empty or animating!");
  isAnimating = true;
  await heap.extractRoot();
  isAnimating = false;
});

clearHeapBtn.addEventListener("click", () => {
  if (isAnimating) return;
  heap.data = [];
  renderHeap();
});

heapTypeSelect.addEventListener("change", async () => {
  if (isAnimating) return;
  const oldData = [...heap.data];
  heap.type = heapTypeSelect.value;
  heap.data = [];
  for (let v of oldData) {
    await heap.insert(v);
  }
});

nodeInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") insertBtn.click();
});

window.addEventListener("resize", () => renderHeap());

renderHeap();
