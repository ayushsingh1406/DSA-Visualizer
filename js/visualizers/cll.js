const listContainer = document.getElementById("listContainer");
const nodeInput = document.getElementById("nodeInput");
const insertBtn = document.getElementById("insertBtn");

class Node {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}

class CircularLinkedList {
  constructor() {
    this.head = null;
  }

  insert(value) {
    const newNode = new Node(value);

    if (!this.head) {
      this.head = newNode;
      newNode.next = this.head; // point to itself
    } else {
      let temp = this.head;
      while (temp.next !== this.head) {
        temp = temp.next;
      }
      temp.next = newNode;
      newNode.next = this.head;
    }
  }

  toArray() {
    let arr = [];
    if (!this.head) return arr;
    let current = this.head;
    do {
      arr.push(current.value);
      current = current.next;
    } while (current !== this.head);
    return arr;
  }
}

const cll = new CircularLinkedList();

function render() {
  listContainer.innerHTML = "";

  const nodes = cll.toArray();
  const n = nodes.length;

  if (n === 0) {
    listContainer.textContent = "List is empty. Insert nodes!";
    return;
  }

  // Constants for layout
  const centerX = listContainer.clientWidth / 2;
  const centerY = listContainer.clientHeight / 2;
  const radius = 120; // radius of circle
  let positions = [];

  // ALWAYS place nodes on a continuous circle
  for (let i = 0; i < n; i++) {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    const x = centerX + radius * Math.cos(angle);
    const y = centerY + radius * Math.sin(angle);
    positions.push({ x, y });
  }

  // Create SVG container for connecting line arcs if not exists
  let svg = document.getElementById("cllSvg");
  if (!svg) {
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.id = "cllSvg";
    svg.style.position = "absolute";
    svg.style.top = "0"; svg.style.left = "0";
    svg.style.width = "100%"; svg.style.height = "100%";
    svg.style.pointerEvents = "none";
    svg.style.zIndex = "1";
    
    // Add arrow defs markers
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    const marker = document.createElementNS("http://www.w3.org/2000/svg", "marker");
    marker.setAttribute("id", "arrow");
    marker.setAttribute("viewBox", "0 0 10 10");
    marker.setAttribute("refX", "25"); // offset for node radius
    marker.setAttribute("refY", "5");
    marker.setAttribute("markerWidth", "6");
    marker.setAttribute("markerHeight", "6");
    marker.setAttribute("orient", "auto-start-reverse");
    const arrowPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    arrowPath.setAttribute("d", "M 0 0 L 10 5 L 0 10 z");
    arrowPath.setAttribute("fill", "var(--accent-purple)");
    marker.appendChild(arrowPath);
    defs.appendChild(marker);
    svg.appendChild(defs);
    
    listContainer.appendChild(svg);
  } else {
    // Clear only previously appended paths safely
    const paths = Array.from(svg.childNodes).filter(n => n.nodeName === "path");
    paths.forEach(p => p.remove());
  }

  const nodeDivs = [];
  for (let i = 0; i < n; i++) {
    const nodeDiv = document.createElement("div");
    nodeDiv.className = "node";
    if (i === 0) nodeDiv.classList.add("head-node");
    if (i === n - 1 && n > 1) nodeDiv.classList.add("tail-node"); // Tail identification color
    
    nodeDiv.textContent = nodes[i];
    nodeDiv.style.left = positions[i].x + "px";
    nodeDiv.style.top = positions[i].y + "px";
    listContainer.appendChild(nodeDiv);
    nodeDivs.push(nodeDiv);
  }

  // Draw edges/arrows between nodes following the circular circumference
  for (let i = 0; i < n; i++) {
    const start = positions[i];
    const end = positions[(i + 1) % n];

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    let d = "";

    if (n === 1) {
      // Self-loop for 1 node
      d = `M ${start.x} ${start.y - 32} A 20 20 0 1 1 ${start.x + 0.1} ${start.y - 32}`;
    } else {
      // Arc tracing perimeter of radius 120
      // Large Arc Flag is always 0 for incremental circular connectors
      d = `M ${start.x} ${start.y} A ${radius} ${radius} 0 0 1 ${end.x} ${end.y}`;
    }

    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "var(--accent-purple)");
    path.setAttribute("stroke-width", "3");
    
    if (n > 1) path.setAttribute("marker-end", "url(#arrow)");

    svg.appendChild(path);
  }
}

insertBtn.addEventListener("click", () => {
  const val = parseInt(nodeInput.value);
  if (isNaN(val)) {
    alert("Please enter a valid number");
    return;
  }
  cll.insert(val);
  render();
  nodeInput.value = "";
  nodeInput.focus();
});

// Initial render
render();

nodeInput.addEventListener("keyup", e => {
  if (e.key === "Enter") insertBtn.click();
});
