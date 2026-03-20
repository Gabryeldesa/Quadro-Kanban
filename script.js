// guarda o card sendo arrastado
let draggedCard = null;

// ================= TEMA =================
const toggleBtn = document.getElementById('toggleTheme');

// troca entre claro/escuro
toggleBtn.onclick = () => {
  document.body.classList.toggle('dark');

  toggleBtn.textContent =
    document.body.classList.contains('dark') ? '☀️' : '🌙';

  // salva no navegador
  localStorage.setItem('theme', document.body.classList.contains('dark'));
};

// carrega tema salvo
if (localStorage.getItem('theme') === 'true') {
  document.body.classList.add('dark');
  toggleBtn.textContent = '☀️';
}

// ================= SALVAR =================
function saveData() {
  const data = [];

  // percorre colunas
  document.querySelectorAll('.cards').forEach(col => {
    const colData = [];

    // pega textos dos cards
    col.querySelectorAll('.card span').forEach(c => {
      colData.push(c.textContent);
    });

    data.push(colData);
  });

  // salva no navegador
  localStorage.setItem('kanbanData', JSON.stringify(data));
}

// ================= CARREGAR =================
function loadData() {
  const data = JSON.parse(localStorage.getItem('kanbanData'));
  if (!data) return;

  document.querySelectorAll('.cards').forEach((col, i) => {
    data[i].forEach(text => {
      col.appendChild(createCard(text));
    });
  });
}

// ================= CRIAR CARD =================
function createCard(text) {
  const card = document.createElement('div');
  card.className = 'card';
  card.draggable = true; // drag no PC

  const span = document.createElement('span');
  span.textContent = text;

  // editar com duplo clique
  span.addEventListener('dblclick', () => {
    span.contentEditable = true;
    span.focus();
  });

  // sair da edição
  span.addEventListener('blur', () => {
    span.contentEditable = false;
    saveData();
  });

  // botão excluir
  const btn = document.createElement('button');
  btn.textContent = 'X';
  btn.className = 'delete-btn';

  btn.onclick = () => {
    card.remove();
    saveData();
  };

  // ===== DRAG PC =====
  card.addEventListener('dragstart', () => {
    draggedCard = card;
    card.classList.add('dragging');
  });

  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
    saveData();
  });

  // ===== DRAG CELULAR (segurar) =====
  let pressTimer = null;
  let isDragging = false;

  // começou a tocar
  card.addEventListener('touchstart', (e) => {
    if (e.target.tagName === 'BUTTON') return;

    // ativa drag após segurar
    pressTimer = setTimeout(() => {
      draggedCard = card;
      card.classList.add('dragging');
      isDragging = true;
    }, 300);
  });

  // movendo dedo
  card.addEventListener('touchmove', (e) => {
    if (!isDragging || !draggedCard) return;

    const touch = e.touches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    const column = target?.closest('.cards');

    if (!column) return;

    const after = getDragAfterElement(column, touch.clientY);

    if (!after) column.appendChild(draggedCard);
    else column.insertBefore(draggedCard, after);
  });

  // soltou
  card.addEventListener('touchend', () => {
    clearTimeout(pressTimer);

    if (isDragging) {
      draggedCard.classList.remove('dragging');
      draggedCard = null;
      saveData();
    }

    isDragging = false;
  });

  card.append(span, btn);
  return card;
}

// ================= ADICIONAR CARD =================
document.querySelectorAll('.add-card').forEach(box => {
  const input = box.querySelector('input');
  const btn = box.querySelector('button');
  const cards = box.parentElement.querySelector('.cards');

  function add() {
    if (!input.value.trim()) return;

    cards.appendChild(createCard(input.value));
    input.value = '';
    saveData();
  }

  // clique
  btn.onclick = add;

  // tecla enter
  input.onkeydown = (e) => {
    if (e.key === 'Enter') add();
  };
});

// ================= DRAG ENTRE COLUNAS (PC) =================
document.querySelectorAll('.cards').forEach(column => {
  column.addEventListener('dragover', (e) => {
    e.preventDefault();

    const after = getDragAfterElement(column, e.clientY);

    if (!after) column.appendChild(draggedCard);
    else column.insertBefore(draggedCard, after);
  });
});

// calcula posição do card
function getDragAfterElement(container, y) {
  const els = [...container.querySelectorAll('.card:not(.dragging)')];

  return els.reduce((closest, el) => {
    const box = el.getBoundingClientRect();
    const offset = y - box.top - el.offsetHeight / 2;

    if (offset < 0 && offset > closest.offset) {
      return { offset, element: el };
    } else return closest;

  }, { offset: -Infinity }).element;
}

// iniciar sistema
loadData();