// graph.js
const graphContainer = document.getElementById("graphContainer");
const nodeLabelInput = document.getElementById("nodeLabelInput");
const addNodeBtn = document.getElementById("addNodeBtn");
const addEdgeBtn = document.getElementById("addEdgeBtn");
const bfsBtn = document.getElementById("bfsBtn");
const dfsBtn = document.getElementById("dfsBtn");
const startNodeSelect = document.getElementById("startNodeSelect");
const generateRandomGraphBtn = document.getElementById("generateRandomGraphBtn");
const clearGraphBtn = document.getElementById("clearGraphBtn");
const stopBtn = document.getElementById("stopBtn");

let isStopPressed = false;
let isTraversing = false;

stopBtn.addEventListener("click", () => {
  if (isTraversing) {
    isStopPressed = true;
    isTraversing = false;
    bfsBtn.disabled = false;
    dfsBtn.disabled = false;
    addNodeBtn.disabled = false;
  }
});

class GraphNode {
  constructor(label) {
    this.label = label;
    this.edges = []; // connected nodes
    this.x = 0;
    this.y = 0;
    this.element = null; // DOM element
  }
}

class Graph {
  constructor() {
    this.nodes = [];
    this.selectedNodes = [];
  }

  addNode(label) {
    if (this.nodes.find((n) => n.label === label)) {
      alert("Node with this label already exists!");
      return false;
    }
    const node = new GraphNode(label);
    this.nodes.push(node);
    this.updatePositions();
    this.updateStartNodeOptions();
    return node;
  }

  addEdge(nodeA, nodeB) {
    if (nodeA.edges.includes(nodeB)) {
      alert("Edge already exists!");
      return false;
    }
    nodeA.edges.push(nodeB);
    nodeB.edges.push(nodeA); // undirected graph
    return true;
  }

  updatePositions() {
    const n = this.nodes.length;
    const centerX = graphContainer.clientWidth / 2;
    const centerY = graphContainer.clientHeight / 2;
    const radius = Math.min(centerX, centerY) - 60;

    for (let i = 0; i < n; i++) {
      const angle = (2 * Math.PI * i) / n - Math.PI / 2;
      this.nodes[i].x = centerX + radius * Math.cos(angle);
      this.nodes[i].y = centerY + radius * Math.sin(angle);
    }
  }

  updateStartNodeOptions() {
    // Clear and add options for dropdown
    startNodeSelect.innerHTML = '<option value="" disabled selected>Select node</option>';
    this.nodes.forEach((node) => {
      const option = document.createElement("option");
      option.value = node.label;
      option.textContent = node.label;
      startNodeSelect.appendChild(option);
    });
  }

  render() {
    graphContainer.innerHTML = "";
    this.nodes.forEach((node) => {
      // Create node div
      const nodeDiv = document.createElement("div");
      nodeDiv.className = "node";
      nodeDiv.textContent = node.label;
      nodeDiv.style.left = node.x + "px";
      nodeDiv.style.top = node.y + "px";
      if (this.selectedNodes.includes(node)) nodeDiv.classList.add("selected");
      graphContainer.appendChild(nodeDiv);
      node.element = nodeDiv;

      // Add click event for selecting nodes to add edges
      nodeDiv.onclick = () => {
        if (this.selectedNodes.includes(node)) {
          this.selectedNodes = this.selectedNodes.filter((n) => n !== node);
          nodeDiv.classList.remove("selected");
        } else {
          if (this.selectedNodes.length < 2) {
            this.selectedNodes.push(node);
            nodeDiv.classList.add("selected");
          } else {
            alert("You can only select 2 nodes to add an edge.");
          }
        }
        addEdgeBtn.disabled = this.selectedNodes.length !== 2;
      };
    });

    // Draw edges as divs
    this.nodes.forEach((node) => {
      node.edges.forEach((targetNode) => {
        if (this.nodes.indexOf(node) > this.nodes.indexOf(targetNode)) return;
        const edgeDiv = document.createElement("div");
        edgeDiv.className = "edge";

        const x1 = node.x;
        const y1 = node.y;
        const x2 = targetNode.x;
        const y2 = targetNode.y;

        const sortedLabels = [node.label, targetNode.label].sort();
        edgeDiv.id = `edge-${sortedLabels[0]}-${sortedLabels[1]}`;

        const length = Math.hypot(x2 - x1, y2 - y1);
        const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);

        edgeDiv.style.width = length + "px";
        edgeDiv.style.left = x1 + "px";
        edgeDiv.style.top = y1 + "px";
        edgeDiv.style.transform = `rotate(${angle}deg)`;

        graphContainer.appendChild(edgeDiv);
      });
    });
  }

  clearVisited() {
    this.nodes.forEach((node) => {
      node.element?.classList.remove("visited");
    });
    const edges = document.getElementsByClassName("edge");
    for (let e of edges) e.classList.remove("highlight");
  }

  async bfs(startNode) {
    this.clearVisited();
    const queue = [];
    const visited = new Set();
    queue.push(startNode);
    visited.add(startNode);

    while (queue.length > 0) {
      if (isStopPressed) { isStopPressed = false; return; }
      const current = queue.shift();
      current.element.classList.add("visited");

      await sleep(600);

      for (const neighbor of current.edges) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);

          const sortedLabels = [current.label, neighbor.label].sort();
          const edgeEl = document.getElementById(`edge-${sortedLabels[0]}-${sortedLabels[1]}`);
          if (edgeEl) edgeEl.classList.add("highlight");
          
          await sleep(200);
        }
      }
    }
  }

  async dfs(startNode) {
    this.clearVisited();
    const visited = new Set();

    const dfsVisit = async (node) => {
      if (isStopPressed) return;
      node.element.classList.add("visited");
      visited.add(node);
      await sleep(600);

      for (const neighbor of node.edges) {
        if (!visited.has(neighbor)) {
          const sortedLabels = [node.label, neighbor.label].sort();
          const edgeEl = document.getElementById(`edge-${sortedLabels[0]}-${sortedLabels[1]}`);
          if (edgeEl) edgeEl.classList.add("highlight");

          await sleep(200);
          await dfsVisit(neighbor);
        }
      }
    };

    await dfsVisit(startNode);
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const graph = new Graph();

addNodeBtn.addEventListener("click", () => {
  const label = nodeLabelInput.value.trim();
  if (!label) {
    alert("Please enter a node label");
    return;
  }
  if (graph.addNode(label)) {
    nodeLabelInput.value = "";
    nodeLabelInput.focus();
    graph.render();
    updateTraversalButtons();
  }
});

addEdgeBtn.addEventListener("click", () => {
  if (graph.selectedNodes.length !== 2) {
    alert("Select two nodes to add an edge");
    return;
  }
  const [nodeA, nodeB] = graph.selectedNodes;
  if (graph.addEdge(nodeA, nodeB)) {
    graph.selectedNodes = [];
    addEdgeBtn.disabled = true;
    graph.render();
    updateTraversalButtons();
  }
});

// Enter key behavior:
// - If input focused & not empty, add node
// - Else if 2 nodes selected, add edge
nodeLabelInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault(); // prevent form submission if any
    const val = nodeLabelInput.value.trim();
    if (val) {
      addNodeBtn.click();
    }
  }
});

document.addEventListener("keydown", (e) => {
  if (
    e.key === "Enter" &&
    document.activeElement !== nodeLabelInput &&
    graph.selectedNodes.length === 2
  ) {
    e.preventDefault();
    addEdgeBtn.click();
  }
});

bfsBtn.addEventListener("click", async () => {
  if (graph.nodes.length === 0) {
    alert("Add nodes first!");
    return;
  }
  const startLabel = startNodeSelect.value;
  if (!startLabel) {
    alert("Select a start node for BFS");
    return;
  }
  const startNode = graph.nodes.find((n) => n.label === startLabel);
  if (!startNode) {
    alert("Invalid start node selected");
    return;
  }
  bfsBtn.disabled = true;
  dfsBtn.disabled = true;
  addNodeBtn.disabled = true;
  addEdgeBtn.disabled = true;
  isTraversing = true;
  await graph.bfs(startNode);
  isTraversing = false;
  bfsBtn.disabled = false;
  dfsBtn.disabled = false;
  addNodeBtn.disabled = false;
  addEdgeBtn.disabled = graph.selectedNodes.length !== 2;
});

dfsBtn.addEventListener("click", async () => {
  if (graph.nodes.length === 0) {
    alert("Add nodes first!");
    return;
  }
  const startLabel = startNodeSelect.value;
  if (!startLabel) {
    alert("Select a start node for DFS");
    return;
  }
  const startNode = graph.nodes.find((n) => n.label === startLabel);
  if (!startNode) {
    alert("Invalid start node selected");
    return;
  }
  bfsBtn.disabled = true;
  dfsBtn.disabled = true;
  addNodeBtn.disabled = true;
  addEdgeBtn.disabled = true;
  isTraversing = true;
  await graph.dfs(startNode);
  isTraversing = false;
  bfsBtn.disabled = false;
  dfsBtn.disabled = false;
  addNodeBtn.disabled = false;
  addEdgeBtn.disabled = graph.selectedNodes.length !== 2;
});

function updateTraversalButtons() {
  const hasNodes = graph.nodes.length > 0;
  bfsBtn.disabled = !hasNodes;
  dfsBtn.disabled = !hasNodes;
}

clearGraphBtn.addEventListener("click", () => {
  graph.nodes = [];
  graph.selectedNodes = [];
  graphContainer.innerHTML = "";
  graph.updateStartNodeOptions();
  updateTraversalButtons();
});

generateRandomGraphBtn.addEventListener("click", () => {
  graph.nodes = [];
  graph.selectedNodes = [];
  
  const labels = ["A", "B", "C", "D", "E", "F", "G"];
  labels.forEach(l => graph.addNode(l));

  for (let i = 0; i < 8; i++) {
    const nA = graph.nodes[Math.floor(Math.random() * graph.nodes.length)];
    const nB = graph.nodes[Math.floor(Math.random() * graph.nodes.length)];
    if (nA !== nB && !nA.edges.includes(nB)) {
      graph.addEdge(nA, nB);
    }
  }

  graph.render();
  updateTraversalButtons();
});
