const treeContainer = document.getElementById("treeContainer");
const treeInput = document.getElementById("treeInput");
const insertBtn = document.getElementById("insertBtn");

let tree = [];

function renderTree() {
  treeContainer.innerHTML = "";
  if (tree.length > 0) {
    treeContainer.appendChild(buildTree(0));
  }
}

function buildTree(index) {
  if (index >= tree.length || tree[index] === null) {
    return document.createTextNode("");
  }

  const nodeDiv = document.createElement("div");
  nodeDiv.className = "node";

  const valueDiv = document.createElement("div");
  valueDiv.className = "node-value";
  valueDiv.textContent = tree[index];
  nodeDiv.appendChild(valueDiv);

  const leftIndex = 2 * index + 1;
  const rightIndex = 2 * index + 2;

  if (leftIndex < tree.length || rightIndex < tree.length) {
    const childrenDiv = document.createElement("div");
    childrenDiv.style.display = "flex";
    childrenDiv.style.justifyContent = "center";
    childrenDiv.style.marginTop = "20px";

    if (leftIndex < tree.length) {
      const leftChild = buildTree(leftIndex);
      if (leftChild.textContent !== "") leftChild.classList?.add("left");
      childrenDiv.appendChild(leftChild);
    }

    if (rightIndex < tree.length) {
      const rightChild = buildTree(rightIndex);
      if (rightChild.textContent !== "") rightChild.classList?.add("right");
      childrenDiv.appendChild(rightChild);
    }

    nodeDiv.appendChild(childrenDiv);
  }

  return nodeDiv;
}

function insertNode() {
  const value = treeInput.value.trim();
  if (value) {
    tree.push(value);
    renderTree();
    treeInput.value = "";
    treeInput.focus();
  }
}

insertBtn.addEventListener("click", insertNode);
treeInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") insertBtn.click();
});

// Initial render
renderTree();
