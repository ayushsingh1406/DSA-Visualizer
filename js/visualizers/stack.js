const stackContainer = document.getElementById('stackContainer');
const stackInput = document.getElementById('stackInput');
const pushBtn = document.getElementById('pushBtn');
const popBtn = document.getElementById('popBtn');

let stack = [];

function renderStack() {
  stackContainer.innerHTML = '';
  for (let i = stack.length - 1; i >= 0; i--) {
    const elem = document.createElement('div');
    elem.className = 'stack-element';
    elem.textContent = stack[i];
    stackContainer.appendChild(elem);
  }
}

function push() {
  const value = stackInput.value.trim();
  if (value === '') {
    alert('Please enter a number to push');
    return;
  }
  stack.push(value);
  renderStack();

  // Animate the pushed element
  const newElem = stackContainer.firstChild;
  newElem.classList.add('pushing');
  setTimeout(() => {
    newElem.classList.remove('pushing');
  }, 400);

  stackInput.value = '';
  stackInput.focus();
}

function pop() {
  if (stack.length === 0) {
    alert('Stack is empty');
    return;
  }

  const topElem = stackContainer.firstChild;
  if (!topElem) return;

  topElem.classList.add('popping');
  setTimeout(() => {
    stack.pop();
    renderStack();
  }, 400);
}

pushBtn.addEventListener('click', push);
popBtn.addEventListener('click', pop);

stackInput.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') {
    push();
  }
});

// Initial render
renderStack();
