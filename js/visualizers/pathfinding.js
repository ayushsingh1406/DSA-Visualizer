const gridContainer = document.getElementById("gridContainer");
const clearBoardBtn = document.getElementById("clearBoardBtn");
const clearPathBtn = document.getElementById("clearPathBtn");
const visualizeBtn = document.getElementById("visualizeBtn");
const algoSelect = document.getElementById("algoSelect");
const generateObstaclesBtn = document.getElementById("generateObstaclesBtn");
const stopBtn = document.getElementById("stopBtn");

const ROWS = 20;
const COLS = 40;
let grid = [];
let startNode = { row: 10, col: 5 };
let targetNode = { row: 10, col: 35 };

let isMousePressed = false;
let isVisualizing = false;
let isStopPressed = false;

stopBtn.addEventListener("click", () => {
  if (isVisualizing) {
    isStopPressed = true;
    isVisualizing = false;
    visualizeBtn.disabled = false;
  }
});

function initializeGrid() {
  gridContainer.innerHTML = "";
  grid = [];
  for (let r = 0; r < ROWS; r++) {
    const currentRow = document.createElement("tr");
    const gridRow = [];
    for (let c = 0; c < COLS; c++) {
      const node = document.createElement("td");
      node.id = `node-${r}-${c}`;
      node.className = "node";
      
      if (r === startNode.row && c === startNode.col) node.classList.add("start");
      if (r === targetNode.row && c === targetNode.col) node.classList.add("target");

      node.addEventListener("mousedown", () => handleMouseDown(r, c));
      node.addEventListener("mouseenter", () => handleMouseEnter(r, c));
      node.addEventListener("mouseup", handleMouseUp);
      
      currentRow.appendChild(node);
      gridRow.push({
        row: r,
        col: c,
        isWall: false,
        isVisited: false,
        previousNode: null,
        distance: Infinity,
        fScore: Infinity,
        gScore: Infinity
      });
    }
    gridContainer.appendChild(currentRow);
    grid.push(gridRow);
  }
}

function handleMouseDown(r, c) {
  if (isVisualizing) return;
  isMousePressed = true;
  toggleWall(r, c);
}

function handleMouseEnter(r, c) {
  if (!isMousePressed || isVisualizing) return;
  toggleWall(r, c);
}

function handleMouseUp() {
  isMousePressed = false;
}

function toggleWall(r, c) {
  if ((r === startNode.row && c === startNode.col) || (r === targetNode.row && c === targetNode.col)) return;
  const nodeInfo = grid[r][c];
  nodeInfo.isWall = !nodeInfo.isWall;
  const element = document.getElementById(`node-${r}-${c}`);
  if (nodeInfo.isWall) element.classList.add("wall");
  else element.classList.remove("wall");
}

function clearBoard() {
  if (isVisualizing) return;
  initializeGrid();
}

function clearPath() {
  if (isVisualizing) return;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const node = grid[r][c];
      node.isVisited = false;
      node.previousNode = null;
      node.distance = Infinity;
      node.fScore = Infinity;
      node.gScore = Infinity;
      const el = document.getElementById(`node-${r}-${c}`);
      el.classList.remove("visited", "path");
      // Force repaint to remove animations
      void el.offsetWidth;
    }
  }
}

clearBoardBtn.addEventListener("click", clearBoard);
clearPathBtn.addEventListener("click", clearPath);

function generateObstacles() {
  if (isVisualizing) return;
  clearPath(); // Clear previous search results only, preserves manual walls
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if ((r === startNode.row && c === startNode.col) || (r === targetNode.row && c === targetNode.col)) continue;
      if (Math.random() < 0.25) {
        grid[r][c].isWall = true;
        document.getElementById(`node-${r}-${c}`).classList.add("wall");
      }
    }
  }
}

generateObstaclesBtn.addEventListener("click", generateObstacles);

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

visualizeBtn.addEventListener("click", async () => {
  if (isVisualizing) return;
  clearPath();
  isVisualizing = true;
  visualizeBtn.disabled = true;
  
  const algo = algoSelect.value;
  if (algo === "dijkstra") {
    await dijkstra();
  } else if (algo === "astar") {
    await astar();
  }
  
  isVisualizing = false;
  visualizeBtn.disabled = false;
});

function getNeighbors(node) {
  const neighbors = [];
  const { row, col } = node;
  if (row > 0) neighbors.push(grid[row - 1][col]);
  if (row < ROWS - 1) neighbors.push(grid[row + 1][col]);
  if (col > 0) neighbors.push(grid[row][col - 1]);
  if (col < COLS - 1) neighbors.push(grid[row][col + 1]);
  return neighbors.filter(n => !n.isWall && !n.isVisited);
}

async function animatePath(target) {
  let curr = target;
  const path = [];
  while (curr !== null) {
    if (isStopPressed) { isStopPressed = false; return; }
    path.push(curr);
    curr = curr.previousNode;
  }
  for (let i = path.length - 1; i >= 0; i--) {
    if (isStopPressed) { isStopPressed = false; return; }
    const node = path[i];
    if ((node.row === startNode.row && node.col === startNode.col) || 
        (node.row === targetNode.row && node.col === targetNode.col)) continue;
    const el = document.getElementById(`node-${node.row}-${node.col}`);
    el.classList.add("path");
    await sleep(20);
  }
}

// --- Dijkstra ---
async function dijkstra() {
  const unvisitedNodes = [];
  grid[startNode.row][startNode.col].distance = 0;
  for (const row of grid) {
    for (const node of row) unvisitedNodes.push(node);
  }

  while (unvisitedNodes.length > 0) {
    if (isStopPressed) return;
    unvisitedNodes.sort((a, b) => a.distance - b.distance);
    const closestNode = unvisitedNodes.shift();

    if (closestNode.isWall) continue;
    if (closestNode.distance === Infinity) return;

    closestNode.isVisited = true;

    if (!(closestNode.row === startNode.row && closestNode.col === startNode.col) &&
        !(closestNode.row === targetNode.row && closestNode.col === targetNode.col)) {
      document.getElementById(`node-${closestNode.row}-${closestNode.col}`).classList.add("visited");
      await sleep(5);
    }

    if (closestNode.row === targetNode.row && closestNode.col === targetNode.col) {
      await animatePath(closestNode);
      return;
    }

    const neighbors = getNeighbors(closestNode);
    for (const neighbor of neighbors) {
      neighbor.distance = closestNode.distance + 1;
      neighbor.previousNode = closestNode;
    }
  }
}

// --- A* ---
function heuristic(nodeA, nodeB) {
  return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
}

async function astar() {
  const start = grid[startNode.row][startNode.col];
  const target = grid[targetNode.row][targetNode.col];
  const openSet = [start];
  
  start.gScore = 0;
  start.fScore = heuristic(start, target);

  while (openSet.length > 0) {
    if (isStopPressed) return;
    openSet.sort((a, b) => a.fScore - b.fScore);
    const current = openSet.shift();

    current.isVisited = true;

    if (!(current.row === startNode.row && current.col === startNode.col) &&
        !(current.row === targetNode.row && current.col === targetNode.col)) {
      document.getElementById(`node-${current.row}-${current.col}`).classList.add("visited");
      await sleep(10);
    }

    if (current === target) {
      await animatePath(current);
      return;
    }

    const neighbors = getNeighbors(current);
    for (const neighbor of neighbors) {
      const tentativeGScore = current.gScore + 1;
      if (tentativeGScore < neighbor.gScore) {
        neighbor.previousNode = current;
        neighbor.gScore = tentativeGScore;
        neighbor.fScore = neighbor.gScore + heuristic(neighbor, target);
        if (!openSet.includes(neighbor)) {
          openSet.push(neighbor);
        }
      }
    }
  }
}

// Initialize
gridContainer.addEventListener("mouseleave", handleMouseUp);
initializeGrid();
