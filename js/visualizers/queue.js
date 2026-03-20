const queueContainer = document.getElementById('queueContainer');
const queueInput = document.getElementById('queueInput');
const enqueueBtn = document.getElementById('enqueueBtn');
const dequeueBtn = document.getElementById('dequeueBtn');

let queue = [];

function renderQueue() {
  queueContainer.innerHTML = '';
  for (let i = 0; i < queue.length; i++) {
    const elem = document.createElement('div');
    elem.className = 'queue-element';
    elem.textContent = queue[i];
    queueContainer.appendChild(elem);
  }
}

function enqueue() {
  const value = queueInput.value.trim();
  if (value === '') {
    alert('Please enter a number to enqueue');
    return;
  }
  queue.push(value);
  renderQueue();

  // Animate the newly added element (last child)
  const newElem = queueContainer.lastChild;
  newElem.classList.add('enqueuing');
  setTimeout(() => {
    newElem.classList.remove('enqueuing');
  }, 400);

  queueInput.value = '';
  queueInput.focus();
}

function dequeue() {
  if (queue.length === 0) {
    alert('Queue is empty');
    return;
  }

  const firstElem = queueContainer.firstChild;
  if (!firstElem) return;

  firstElem.classList.add('dequeuing');
  setTimeout(() => {
    queue.shift();
    renderQueue();
  }, 400);
}

enqueueBtn.addEventListener('click', enqueue);
dequeueBtn.addEventListener('click', dequeue);

queueInput.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') {
    enqueue();
  }
});

// Initial render
renderQueue();
