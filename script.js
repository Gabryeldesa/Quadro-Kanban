let draggedCard = null;

// ================= tema =================
const toggleBtn = document.getElementById('toggleTheme');

toggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark');

  toggleBtn.textContent =
    document.body.classList.contains('dark') ? '☀️' : '🌙';

  localStorage.setItem('theme', document.body.classList.contains('dark'));
});

if (localStorage.getItem('theme') === 'true') {
  document.body.classList.add('dark');
  toggleBtn.textContent = '☀️';
}

// ================= salvar =================
function saveData() {
  const columns = document.querySelectorAll('.cards');
  const data = [];

  columns.forEach(column => {
    const cards = column.querySelectorAll('.card span');
    const columnData = [];

    cards.forEach(card => columnData.push(card.textContent));

    data.push(columnData);
  });

  localStorage.setItem('kanbanData', JSON.stringify(data));
}

// ================= carregar =================
function loadData() {
  const data = JSON.parse(localStorage.getItem('kanbanData'));
  if (!data) return;

  const columns = document.querySelectorAll('.cards');

  columns.forEach((column, index) => {
    data[index].forEach(text => {
      column.appendChild(createCard(text));
    });
  });
}

// ================= criar card =================
function createCard(text) {
  const card = document.createElement('div');
  card.className = 'card';
  card.draggable = true;

  const span = document.createElement('span');
  span.textContent = text;

  span.addEventListener('dblclick', () => {
    span.contentEditable = true;
    span.focus();
  });

  span.addEventListener('blur', () => {
    span.contentEditable = false;
    saveData();
  });

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = 'X';
  deleteBtn.className = 'delete-btn';

  deleteBtn.addEventListener('click', () => {
    card.remove();
    saveData();
  });

  // drag desktop
  card.addEventListener('dragstart', () => {
    draggedCard = card;
    card.classList.add('dragging');
  });

  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
    saveData();
  });

  // touch mobile
  card.addEventListener('touchstart', () => {
    draggedCard = card;
  });

  card.addEventListener('touchend', (e) => {
    const touch = e.changedTouches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    const column = target?.closest('.cards');

    if (column && draggedCard) {
      column.appendChild(draggedCard);
      saveData();
    }

    draggedCard = null;
  });

  card.append(span, deleteBtn);
  return card;
}

// ================= adicionar =================
document.querySelectorAll('.add-card').forEach(container => {
  const input = container.querySelector('input');
  const button = container.querySelector('button');
  const cardsContainer = container.parentElement.querySelector('.cards');

  function addCard() {
    if (!input.value.trim()) return;

    cardsContainer.appendChild(createCard(input.value));
    input.value = '';
    saveData();
  }

  button.addEventListener('click', addCard);

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addCard();
  });
});

// ================= drag cards =================
document.querySelectorAll('.cards').forEach(column => {
  column.addEventListener('dragover', (e) => {
    e.preventDefault();

    const after = getDragAfterElement(column, e.clientY);

    if (!after) column.appendChild(draggedCard);
    else column.insertBefore(draggedCard, after);
  });
});

function getDragAfterElement(container, y) {
  const elements = [...container.querySelectorAll('.card:not(.dragging)')];

  return elements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;

    if (offset < 0 && offset > closest.offset) {
      return { offset, element: child };
    } else return closest;

  }, { offset: -Infinity }).element;
}

// ================= DRAG COLUNAS =================
let draggedColumn = null;
let offsetX = 0;
let offsetY = 0;

document.querySelectorAll('.column').forEach(column => {

  column.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.card')) return;

    draggedColumn = column;

    const rect = column.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    column.style.position = 'fixed';
    column.style.zIndex = '1000';
    column.style.width = rect.width + 'px';

    column.classList.add('dragging');

    moveAt(e.pageX, e.pageY);

    column.setPointerCapture(e.pointerId);
  });

  column.addEventListener('pointermove', (e) => {
    if (!draggedColumn) return;

    moveAt(e.pageX, e.pageY);

    const board = document.querySelector('.board');
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const target = el?.closest('.column');

    if (!target || target === draggedColumn) return;

    const after = getColumnAfterElement(board, e.clientX);

    if (!after) board.appendChild(draggedColumn);
    else board.insertBefore(draggedColumn, after);
  });

  column.addEventListener('pointerup', () => {
    if (!draggedColumn) return;

    column.style.position = '';
    column.style.zIndex = '';
    column.style.left = '';
    column.style.top = '';
    column.style.width = '';

    column.classList.remove('dragging');

    draggedColumn = null;
  });

  function moveAt(x, y) {
    column.style.left = x - offsetX + 'px';
    column.style.top = y - offsetY + 'px';
  }

});

// posição coluna
function getColumnAfterElement(container, x) {
  const columns = [...container.querySelectorAll('.column:not(.dragging)')];

  return columns.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = x - box.left - box.width / 2;

    if (offset < 0 && offset > closest.offset) {
      return { offset, element: child };
    } else return closest;

  }, { offset: -Infinity }).element;
}

// iniciar
loadData();