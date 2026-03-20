// card sendo arrastado
let draggedCard = null;

// ================= TEMA =================
const toggleBtn = document.getElementById('toggleTheme');

// troca tema
toggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark');

  toggleBtn.textContent =
    document.body.classList.contains('dark') ? '☀️' : '🌙';

  localStorage.setItem('theme', document.body.classList.contains('dark'));
});

// carrega tema salvo
if (localStorage.getItem('theme') === 'true') {
  document.body.classList.add('dark');
  toggleBtn.textContent = '☀️';
}

// ================= SALVAR =================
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

// ================= CARREGAR =================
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

// ================= CRIAR CARD =================
function createCard(text) {
  const card = document.createElement('div');
  card.className = 'card';
  card.draggable = true; // drag desktop

  // texto
  const span = document.createElement('span');
  span.textContent = text;

  // editar texto
  span.addEventListener('dblclick', () => {
    span.contentEditable = true;
    span.focus();
  });

  span.addEventListener('blur', () => {
    span.contentEditable = false;
    saveData();
  });

  // botão excluir
  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = 'X';
  deleteBtn.className = 'delete-btn';

  deleteBtn.addEventListener('click', () => {
    card.remove();
    saveData();
  });

  // ===== DRAG DESKTOP =====
  card.addEventListener('dragstart', () => {
    draggedCard = card;
    card.classList.add('dragging');
  });

  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
    saveData();
  });

  // ===== DRAG MOBILE =====
  card.addEventListener('touchstart', () => {
    draggedCard = card;
    card.classList.add('dragging');
  });

  card.addEventListener('touchmove', (e) => {
    if (!draggedCard) return;

    const touch = e.touches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    const column = target?.closest('.cards');

    if (!column) return;

    const afterElement = getDragAfterElement(column, touch.clientY);

    if (!afterElement) {
      column.appendChild(draggedCard);
    } else {
      column.insertBefore(draggedCard, afterElement);
    }
  });

  card.addEventListener('touchend', () => {
    if (!draggedCard) return;

    draggedCard.classList.remove('dragging');
    draggedCard = null;
    saveData();
  });

  card.appendChild(span);
  card.appendChild(deleteBtn);

  return card;
}

// ================= ADICIONAR CARD =================
document.querySelectorAll('.add-card').forEach(container => {
  const input = container.querySelector('input');
  const button = container.querySelector('button');
  const cardsContainer = container.parentElement.querySelector('.cards');

  function addCard() {
    if (input.value.trim() === '') return;

    const card = createCard(input.value);
    cardsContainer.appendChild(card);

    input.value = '';
    saveData();
  }

  // botão
  button.addEventListener('click', addCard);

  // enter
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addCard();
  });
});

// ================= DRAG DESKTOP ENTRE COLUNAS =================
document.querySelectorAll('.cards').forEach(column => {
  column.addEventListener('dragover', (e) => {
    e.preventDefault();

    const afterElement = getDragAfterElement(column, e.clientY);

    if (afterElement == null) {
      column.appendChild(draggedCard);
    } else {
      column.insertBefore(draggedCard, afterElement);
    }
  });
});

// posição do card
function getDragAfterElement(container, y) {
  const elements = [...container.querySelectorAll('.card:not(.dragging)')];

  return elements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;

    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// iniciar
loadData();