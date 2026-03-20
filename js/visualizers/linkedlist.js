const listContainer = document.getElementById("listContainer");
const nodeInput = document.getElementById("nodeInput");
const listType = document.getElementById("listType");
const insertHeadBtn = document.getElementById("insertHeadBtn");
const insertTailBtn = document.getElementById("insertTailBtn");
const deleteHeadBtn = document.getElementById("deleteHeadBtn");
const deleteTailBtn = document.getElementById("deleteTailBtn");

let ll = [];

function render() {
  listContainer.innerHTML = "";
  if (ll.length === 0) {
    listContainer.innerHTML = `<span class="null-pointer">NULL</span>`;
    return;
  }

  const isDoubly = listType.value === "doubly";

  ll.forEach((val, index) => {
    const groupDiv = document.createElement("div");
    groupDiv.className = "node-group";

    // Create the Node Box
    const nodeBox = document.createElement("div");
    nodeBox.className = "node-box";
    nodeBox.textContent = val;
    groupDiv.appendChild(nodeBox);

    // Create the Pointer (if not the last element, or show NULL if last)
    if (index < ll.length - 1) {
      const pointerContainer = document.createElement("div");
      pointerContainer.className = "pointer-container";

      const pointerForward = document.createElement("div");
      pointerForward.className = "pointer-forward";
      pointerContainer.appendChild(pointerForward);

      if (isDoubly) {
        const pointerBackward = document.createElement("div");
        pointerBackward.className = "pointer-backward";
        pointerContainer.appendChild(pointerBackward);
      }
      groupDiv.appendChild(pointerContainer);
    } else {
      const pointerContainer = document.createElement("div");
      pointerContainer.className = "pointer-container";
      
      const pointerForward = document.createElement("div");
      pointerForward.className = "pointer-forward";
      pointerContainer.appendChild(pointerForward);
      
      const nullLabel = document.createElement("span");
      nullLabel.className = "null-pointer";
      nullLabel.textContent = "NULL";
      
      const wrapper = document.createElement("div");
      wrapper.style.display = "flex";
      wrapper.style.alignItems = "center";
      wrapper.appendChild(pointerContainer);
      wrapper.appendChild(nullLabel);
      
      groupDiv.appendChild(wrapper);
    }

    listContainer.appendChild(groupDiv);
  });
}

function getValue() {
  const val = parseInt(nodeInput.value);
  if (isNaN(val)) {
    alert("Please enter a valid number");
    return null;
  }
  return val;
}

insertHeadBtn.addEventListener("click", () => {
  const v = getValue();
  if (v !== null) {
    ll.unshift(v);
    render();
    nodeInput.value = "";
    nodeInput.focus();
  }
});

insertTailBtn.addEventListener("click", () => {
  const v = getValue();
  if (v !== null) {
    ll.push(v);
    render();
    nodeInput.value = "";
    nodeInput.focus();
  }
});

function animateRemoval(index, callback) {
  const nodes = listContainer.querySelectorAll(".node-group");
  if (nodes[index]) {
    nodes[index].classList.add("removing");
    setTimeout(callback, 400);
  } else {
    callback();
  }
}

deleteHeadBtn.addEventListener("click", () => {
  if (ll.length === 0) return;
  animateRemoval(0, () => {
    ll.shift();
    render();
  });
});

deleteTailBtn.addEventListener("click", () => {
  if (ll.length === 0) return;
  animateRemoval(ll.length - 1, () => {
    ll.pop();
    render();
  });
});

listType.addEventListener("change", () => {
  render();
});

nodeInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") insertTailBtn.click();
});

render();
