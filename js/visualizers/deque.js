const dequeContainer = document.getElementById('dequeContainer');
const dequeInput = document.getElementById('dequeInput');
const insertFrontBtn = document.getElementById('insertFrontBtn');
const insertRearBtn = document.getElementById('insertRearBtn');
const deleteFrontBtn = document.getElementById('deleteFrontBtn');
const deleteRearBtn = document.getElementById('deleteRearBtn');

let deque = [];

function renderDeque() {
  dequeContainer.innerHTML = '';
  deque.forEach((num) => {
    const elem = document.createElement('div');
    elem.className = 'deque-element';
    elem.textContent = num;
    dequeContainer.appendChild(elem);
  });
}

function insertFront() {
  const val = parseInt(dequeInput.value);
  if (isNaN(val)) {
    alert('Please enter a valid number to insert at front');
    return;
  }
  deque.unshift(val);
  renderDeque();

  const newElem = dequeContainer.firstChild;
  newElem.classList.add('inserting-front');
  setTimeout(() => newElem.classList.remove('inserting-front'), 400);

  dequeInput.value = '';
  dequeInput.focus();
}

function insertRear() {
  const val = parseInt(dequeInput.value);
  if (isNaN(val)) {
    alert('Please enter a valid number to insert at rear');
    return;
  }
  deque.push(val);
  renderDeque();

  const newElem = dequeContainer.lastChild;
  newElem.classList.add('inserting-rear');
  setTimeout(() => newElem.classList.remove('inserting-rear'), 400);

  dequeInput.value = '';
  dequeInput.focus();
}

function deleteFront() {
  if (deque.length === 0) {
    alert('Deque is empty');
    return;
  }

  const firstElem = dequeContainer.firstChild;
  firstElem.classList.add('deleting-front');
  firstElem.addEventListener('animationend', () => {
    deque.shift();
    renderDeque();
  }, { once: true });
}

function deleteRear() {
  if (deque.length === 0) {
    alert('Deque is empty');
    return;
  }

  const lastElem = dequeContainer.lastChild;
  lastElem.classList.add('deleting-rear');
  lastElem.addEventListener('animationend', () => {
    deque.pop();
    renderDeque();
  }, { once: true });
}

insertFrontBtn.addEventListener('click', insertFront);
insertRearBtn.addEventListener('click', insertRear);
deleteFrontBtn.addEventListener('click', deleteFront);
deleteRearBtn.addEventListener('click', deleteRear);

dequeInput.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') {
    insertRear();
  }
});

renderDeque();
