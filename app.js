import { caminho, criarJogo, lerPalavra } from './jogo.js';

const $ = id => document.getElementById(id);
const grid = $('grid');
const list = $('list');
const found = new Set();
const preferences = ['sound', 'motion', 'contrast', 'large'];
let game;
let cells;
let start = null;
let drag = null;
let hint = null;
let focusIndex = 0;
let audio;

function status(message) {
  $('feedback').textContent = message;
}

function updateProgress() {
  const total = game.palavras.length;
  $('count').textContent = found.size + ' de ' + total;
  $('progress').max = total;
  $('progress').value = found.size;
  $('hint').disabled = found.size === total;
  for (const word of list.children) {
    const done = found.has(word.dataset.word);
    word.classList.toggle('found', done);
    word.setAttribute('aria-label', word.dataset.word + (done ? ', encontrada' : ''));
  }
}

function newGame() {
  game = criarJogo($('theme').value, Number($('level').value));
  found.clear();
  start = hint = drag = null;
  focusIndex = 0;
  grid.style.setProperty('--size', game.tamanho);
  grid.replaceChildren();
  cells = [];
  for (let row = 0; row < game.tamanho; row++) {
    const line = document.createElement('div');
    line.setAttribute('role', 'row');
    for (let col = 0; col < game.tamanho; col++) {
      const index = row * game.tamanho + col;
      const cell = document.createElement('button');
      cell.setAttribute('role', 'gridcell');
      cell.type = 'button';
      cell.dataset.index = index;
      cell.tabIndex = index === 0 ? 0 : -1;
      cell.textContent = game.grade[index];
      cell.setAttribute('aria-label', cell.textContent + ', linha ' + (row + 1) + ', coluna ' + (col + 1));
      cell.setAttribute('aria-selected', 'false');
      line.append(cell);
      cells.push(cell);
    }
    grid.append(line);
  }
  list.replaceChildren();
  for (const word of game.palavras) {
    const item = document.createElement('li');
    item.dataset.word = word;
    item.textContent = word;
    list.append(item);
  }
  updateProgress();
  status('Qual você vai encontrar primeiro?');
}

function moveFocus(index) {
  cells[focusIndex].tabIndex = -1;
  focusIndex = index;
  cells[index].tabIndex = 0;
  cells[index].focus({ preventScroll: true });
}

function highlight(path) {
  const selected = new Set(path);
  cells.forEach((cell, i) => cell.classList.toggle('active', selected.has(i)));
}

function clearSelection() {
  start = null;
  highlight([]);
}

function clearHint() {
  if (hint !== null) cells[hint].classList.remove('hint');
  hint = null;
}

function finish(path) {
  clearSelection();
  const word = lerPalavra(game.grade, path, game.palavras);
  if (!word) {
    status('Tente outro caminho. Você consegue!');
    return;
  }
  if (found.has(word)) {
    status('Você já encontrou ' + word + '.');
    return;
  }
  clearHint();
  found.add(word);
  for (const index of path) {
    cells[index].classList.add('found');
    cells[index].setAttribute('aria-selected', 'true');
  }
  updateProgress();
  playSound();
  status(found.size === game.palavras.length
    ? 'Parabéns! Você encontrou todas as palavras!'
    : 'Muito bem! Você encontrou ' + word + '.');
}

function select(index) {
  moveFocus(index);
  if (start === null) {
    start = index;
    highlight([start]);
    status('Agora escolha a última letra.');
  } else if (start === index) {
    clearSelection();
    status('Escolha a primeira letra.');
  } else {
    finish(caminho(start, index, game.tamanho));
  }
}

function cellAt(event) {
  const element = document.elementFromPoint(event.clientX, event.clientY);
  const cell = element?.closest('[data-index]');
  return cell && grid.contains(cell) ? Number(cell.dataset.index) : null;
}

grid.addEventListener('pointerdown', event => {
  const cell = event.target.closest('[data-index]');
  if (!cell || !event.isPrimary || event.button !== 0) return;
  event.preventDefault();
  const index = Number(cell.dataset.index);
  drag = { id: event.pointerId, index };
  grid.setPointerCapture(drag.id);
  moveFocus(index);
  highlight([start ?? index]);
});
grid.addEventListener('pointermove', event => {
  if (event.pointerId !== drag?.id) return;
  const end = cellAt(event);
  if (end !== null) highlight(caminho(drag.index, end, game.tamanho));
});
grid.addEventListener('pointerup', event => {
  if (event.pointerId !== drag?.id) return;
  const origin = drag.index;
  drag = null;
  const end = cellAt(event);
  if (end === null) {
    clearSelection();
    status('Escolha a primeira letra.');
    return;
  }
  if (end === origin) return select(end);
  moveFocus(end);
  finish(caminho(origin, end, game.tamanho));
});
grid.addEventListener('pointercancel', () => {
  drag = null;
  clearSelection();
});
// Leitores de tela podem ativar uma célula com um clique sem evento de ponteiro.
grid.addEventListener('click', event => {
  if (event.detail === 0 && event.target.dataset.index !== undefined) select(Number(event.target.dataset.index));
});
grid.addEventListener('keydown', event => {
  const size = game.tamanho;
  const row = Math.floor(focusIndex / size);
  const col = focusIndex % size;
  const moves = {
    ArrowLeft: col > 0 ? -1 : 0,
    ArrowRight: col < size - 1 ? 1 : 0,
    ArrowUp: row > 0 ? -size : 0,
    ArrowDown: row < size - 1 ? size : 0
  };
  if (event.key === 'Escape') {
    clearSelection();
    status('Escolha a primeira letra.');
  } else if (event.key in moves) {
    event.preventDefault();
    moveFocus(focusIndex + moves[event.key]);
    if (start !== null) highlight(caminho(start, focusIndex, size));
  }
});

$('hint').addEventListener('click', () => {
  clearSelection();
  clearHint();
  const word = game.palavras.find(item => !found.has(item));
  hint = game.rotas.get(word)[0];
  cells[hint].classList.add('hint');
  moveFocus(hint);
  status('Aqui começa ' + word + '. Linha ' + (Math.floor(hint / game.tamanho) + 1) +
    ', coluna ' + (hint % game.tamanho + 1) + '.');
});

function playSound() {
  if (!$('sound').checked || !audio) return;
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  const now = audio.currentTime;
  oscillator.frequency.value = 494;
  volume.gain.setValueAtTime(0, now);
  volume.gain.linearRampToValueAtTime(0.06, now + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.3);
}

function applyPreference(name) {
  const enabled = $(name).checked;
  document.body.classList.toggle(name, enabled);
  if (name === 'sound' && enabled && window.AudioContext) {
    audio ??= new AudioContext();
    audio.resume();
  }
}

for (const name of preferences) {
  const input = $(name);
  input.addEventListener('change', () => applyPreference(name));
}
$('motion').checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
applyPreference('motion');
$('contrast').checked = matchMedia('(prefers-contrast: more)').matches;
applyPreference('contrast');

for (const [button, dialog] of [['help', 'instructions'], ['settings', 'preferences']]) {
  $(button).addEventListener('click', () => $(dialog).showModal());
  $(dialog).querySelector('.close').addEventListener('click', () => $(dialog).close());
}
$('theme').addEventListener('change', newGame);
$('level').addEventListener('change', newGame);
$('new').addEventListener('click', newGame);
newGame();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    status('Você pode brincar com a internet ligada.');
  });
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  $('install').hidden = false;
  $('install').onclick = async () => {
    await event.prompt();
    $('install').hidden = true;
  };
});
