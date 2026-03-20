const treeContainer = document.getElementById("treeContainer");
const nodeInput = document.getElementById("nodeInput");
const insertBtn = document.getElementById("insertBtn");
const searchBtn = document.getElementById("searchBtn");

class TreeNode {
  constructor(value) {
    this.value = value;
    this.left = null;
    this.right = null;
    // positions for visualization
    this.x = 0;
    this.y = 0;
  }
}

class BST {
  constructor() {
    this.root = null;
    this.nodes = [];
  }

  insert(value) {
    const newNode = new TreeNode(value);
    if (!this.root) {
      this.root = newNode;
      this.nodes.push(newNode);
      return;
    }
    this._insertRec(this.root, newNode);
  }

  _insertRec(current, newNode) {
    if (newNode.value < current.value) {
      if (!current.left) {
        current.left = newNode;
        this.nodes.push(newNode);
      } else {
        this._insertRec(current.left, newNode);
      }
    } else if (newNode.value > current.value) {
      if (!current.right) {
        current.right = newNode;
        this.nodes.push(newNode);
      } else {
        this._insertRec(current.right, newNode);
      }
    } else {
      alert("Value already exists in BST!");
    }
  }
}

// Constants for visualization layout
const NODE_SIZE = 50;
const VERTICAL_GAP = 100;
const HORIZONTAL_GAP = 40;

const bst = new BST();

// Calculate node positions with simple algorithm (in-order layout)
function calculatePositions() {
  let x = 0;

  function inorder(node, depth) {
    if (!node) return;
    inorder(node.left, depth + 1);
    node.x = x++;
    node.y = depth;
    inorder(node.right, depth + 1);
  }
  inorder(bst.root, 0);

  // Scale x to container width
  if (!bst.root) return;
  const nodes = bst.nodes;
  const minX = Math.min(...nodes.map(n => n.x));
  const maxX = Math.max(...nodes.map(n => n.x));
  const containerWidth = treeContainer.clientWidth;

  const scale = (containerWidth - NODE_SIZE * 2) / (maxX - minX || 1);

  nodes.forEach(node => {
    node.x = NODE_SIZE + (node.x - minX) * scale;
    node.y = VERTICAL_GAP + node.y * VERTICAL_GAP;
  });
}

// Clear tree container and redraw nodes and edges
function render() {
  treeContainer.innerHTML = "";

  if (!bst.root) return;

  calculatePositions();

  // Draw edges first
  bst.nodes.forEach(node => {
    if (node.left) drawEdge(node, node.left);
    if (node.right) drawEdge(node, node.right);
  });

  // Draw nodes
  bst.nodes.forEach(node => {
    const div = document.createElement("div");
    div.className = "node";
    div.textContent = node.value;
    div.style.left = `${node.x}px`;
    div.style.top = `${node.y}px`;
    treeContainer.appendChild(div);
  });
}

// Draw edge between parent and child as rotated div
function drawEdge(parent, child) {
  const edge = document.createElement("div");
  edge.className = "edge";

  const x1 = parent.x;
  const y1 = parent.y;
  const x2 = child.x;
  const y2 = child.y;

  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);

  edge.style.width = `${length}px`;
  edge.style.height = "3px";
  edge.style.left = `${x1}px`;
  edge.style.top = `${y1}px`;
  edge.style.transform = `rotate(${angle}deg)`;

  treeContainer.appendChild(edge);
}

// Insert button click
insertBtn.addEventListener("click", () => {
  const val = parseInt(nodeInput.value);
  if (isNaN(val)) {
    alert("Please enter a valid number");
    return;
  }
  bst.insert(val);
  render();
  nodeInput.value = "";
  nodeInput.focus();
});

// Search button click with highlight animation
searchBtn.addEventListener("click", () => {
  const val = parseInt(nodeInput.value);
  if (isNaN(val)) {
    alert("Please enter a valid number");
    return;
  }
  highlightSearchPath(bst.root, val);
});

function highlightSearchPath(node, val) {
  if (!node) {
    alert("Value not found");
    return;
  }

  // Clear previous highlights
  clearHighlights();

  const pathNodes = [];
  let current = node;

  while (current) {
    pathNodes.push(current);
    if (val === current.value) break;
    else if (val < current.value) current = current.left;
    else current = current.right;
  }

  if (!pathNodes.length || pathNodes[pathNodes.length - 1].value !== val) {
    alert("Value not found");
    return;
  }

  animateHighlight(pathNodes);
}

function animateHighlight(nodes, index = 0) {
  if (index >= nodes.length) return;

  const nodeValue = nodes[index].value;
  const nodeDivs = [...treeContainer.getElementsByClassName("node")];
  const targetDiv = nodeDivs.find(div => div.textContent == nodeValue);

  if (!targetDiv) return;

  targetDiv.classList.add("highlight");

  setTimeout(() => {
    targetDiv.classList.remove("highlight");
    animateHighlight(nodes, index + 1);
  }, 800);
}

function clearHighlights() {
  [...treeContainer.getElementsByClassName("node")].forEach(div => {
    div.classList.remove("highlight");
  });
}

// Initial render (empty)
render();

// Allow Enter key to trigger insert
nodeInput.addEventListener("keyup", e => {
  if (e.key === "Enter") insertBtn.click();
});
