// estado drag
let draggedCard = null;

// tema
const toggleBtn = document.getElementById('toggleTheme');

toggleBtn.addEventListener('click', () => {
  document.body.classList.toggle('dark');

  toggleBtn.textContent =
    document.body.classList.contains('dark') ? '☀️' : '🌙';
});

// criar card
function createCard(text) {
  const card = document.createElement('div');
  card.className = 'card';
  card.draggable = true;

  const span = document.createElement('span');
  span.textContent = text;

  // editar
  span.addEventListener('dblclick', () => {
    span.contentEditable = true;
    span.focus();
  });

  span.addEventListener('blur', () => {
    span.contentEditable = false;
  });

  // excluir
  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = 'X';
  deleteBtn.className = 'delete-btn';

  deleteBtn.addEventListener('click', () => {
    card.remove();
  });

  // drag
  card.addEventListener('dragstart', () => {
    draggedCard = card;
    card.classList.add('dragging');
  });

  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
  });

  card.appendChild(span);
  card.appendChild(deleteBtn);

  return card;
}

// adicionar
// adicionar
document.querySelectorAll('.add-card').forEach(container => {
  const input = container.querySelector('input');
  const button = container.querySelector('button');
  const cardsContainer = container.parentElement.querySelector('.cards');

  // função para criar card
  function addCard() {
    if (input.value.trim() === '') return;

    const card = createCard(input.value);
    cardsContainer.appendChild(card);

    input.value = '';
  }

  // clique no botão
  button.addEventListener('click', addCard);

  // pressionar ENTER
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      addCard();
    }
  });
});

// drag + ordenar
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

// posição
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