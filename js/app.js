/**
 * TACTHUB - APP.JS
 * Entry point da aplicação
 */

import { $, $$, debounce, formatDate, generateId } from './utils.js';
import { loadFormations, renderPlayers, setFormation as setFormationFn } from './formations.js';
import { playsStorage, formationsStorage } from './storage.js';
import { initModals, openModal } from './modal.js';
import { exportPNG, exportJSON, exportPDF } from './export.js';

// State Management
let currentSport = 'futebol';
let currentTool = 'draw';
let currentColor = '#00C853';
let canvasReady = false;
let drawing = false;
let startX, startY;
let snapshot;
let playerCount = 0;
let sportsData = [];
let formations = [];
let currentFormationIndex = 0;
let currentSportData = null;

// Undo/Redo State
let history = [];
let historyIndex = -1;
const MAX_HISTORY = 50;

// Initialize the app
document.addEventListener('DOMContentLoaded', async () => {
  console.log('🎯 TactHub initialized');

  // Load initial data
  formations = await loadFormations();
  await loadSportsData();

  // Initialize modules
  initNavigation();
  initRevealAnimations();
  initHeroAnimation();
  initPlayerHoverEffects();
  initSportSelector();
  initTabs();
  initFormations();
  initCanvas();
  initLibrary();
  initModals();

  // Initialize with default formation
  setTimeout(() => renderPlayers(formations[0]?.players), 300);
});

/**
 * Navigation & Mobile Menu
 */
function initNavigation() {
  const navToggle = $('#navToggle');
  const navLinks = $('#navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Abrir menu');
      });
    });
  }

  // Scroll Spy
  const sections = $$('section[id]');
  const navAnchors = $$('.nav-links a[href^="#"]');

  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(anchor => {
          anchor.classList.toggle('active', anchor.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px' });

  sections.forEach(section => spyObserver.observe(section));
}

/**
 * Reveal animations on scroll
 */
function initRevealAnimations() {
  const reveals = $$('.reveal');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), index * 60);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  reveals.forEach(el => revealObserver.observe(el));
}

/**
 * Hero field animation
 */
function initHeroAnimation() {
  const paths = [
    { id: 'jogada1', seta: 'seta1', dur: 800, delay: 600 },
    { id: 'jogada2', seta: 'seta2', dur: 600, delay: 1500 },
    { id: 'jogada3', seta: 'seta3', dur: 700, delay: 2200 },
    { id: 'jogada4', seta: null, dur: 600, delay: 3000 }
  ];

  const animatePaths = () => {
    paths.forEach(({ id, seta, dur, delay }) => {
      const path = $(`#${id}`);
      if (!path) return;

      const len = path.getTotalLength ? path.getTotalLength() : 100;
      path.style.strokeDasharray = len;
      path.style.strokeDashoffset = len;

      setTimeout(() => {
        path.style.transition = `stroke-dashoffset ${dur}ms ease`;
        path.style.strokeDashoffset = '0';
        if (seta) {
          const s = $(`#${seta}`);
          if (s) setTimeout(() => s.style.opacity = '1', dur * 0.8);
        }
      }, delay);
    });

    setTimeout(() => {
      paths.forEach(({ id, seta }) => {
        const path = $(`#${id}`);
        if (!path) return;
        const len = path.getTotalLength ? path.getTotalLength() : 100;
        path.style.transition = 'none';
        path.style.strokeDashoffset = len;
        if (seta) {
          const s = $(`#${seta}`);
          if (s) s.style.opacity = '0';
        }
      });
      setTimeout(animatePaths, 400);
    }, 5500);
  };

  setTimeout(animatePaths, 1200);
}

/**
 * Hero player hover effects
 */
function initPlayerHoverEffects() {
  for (let i = 0; i <= 10; i++) {
    const el = $(`#p${i}`);
    if (!el) continue;
    el.style.cursor = 'pointer';
    el.addEventListener('mouseenter', () => {
      el.style.transform = 'scale(1.3)';
      el.style.transformOrigin = `${el.getAttribute('cx')}px ${el.getAttribute('cy')}px`;
      el.style.transition = 'transform 0.15s';
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'scale(1)';
    });
  }
}

/**
 * Sports Selector
 */
async function loadSportsData() {
  try {
    const response = await fetch('../data/sports.json');
    const data = await response.json();
    sportsData = data.sports;
  } catch (error) {
    console.error('Erro ao carregar modalidades:', error);
    sportsData = [];
  }
}

function initSportSelector() {
  const selector = $('#sportSelector');
  if (!selector || sportsData.length === 0) return;

  sportsData.forEach(sport => {
    const btn = document.createElement('button');
    btn.className = `sport-btn${sport.id === currentSport ? ' active' : ''}`;
    btn.innerHTML = `<span class="sport-emoji" aria-hidden="true">${sport.emoji}</span>${sport.name}`;
    btn.addEventListener('click', () => selectSport(sport.id, btn));
    selector.appendChild(btn);
  });

  renderSport(currentSport);
}

function selectSport(sportId, btn) {
  if (sportId === currentSport) return;
  currentSport = sportId;

  $$('.sport-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const display = $('#sportDisplay');
  display.classList.add('fading');
  setTimeout(() => {
    renderSport(sportId);
    display.classList.remove('fading');
  }, 220);
}

function renderSport(sportId) {
  const sport = sportsData.find(s => s.id === sportId);
  if (!sport) return;
  currentSportData = sport;
  currentFormationIndex = 0;

  $('#sportFieldLabel').textContent = sport.fieldLabel;

  const svg = $('#sport-svg');
  if (svg) {
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 500 340');

    // Campo base por esporte
    switch (sportId) {
      case 'futebol':
        svg.innerHTML += `
          <rect width="500" height="340" fill="#0A1F0F"></rect>
          <rect x="12" y="12" width="476" height="316" rx="4" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"></rect>
          <line x1="250" y1="12" x2="250" y2="328" stroke="rgba(255,255,255,0.15)" stroke-width="1.5"></line>
          <circle cx="250" cy="170" r="46" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1.5"></circle>
          <circle cx="250" cy="170" r="3" fill="rgba(255,255,255,0.3)"></circle>
          <rect x="12" y="100" width="80" height="140" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.2"></rect>
          <rect x="408" y="100" width="80" height="140" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.2"></rect>
          <rect x="12" y="127" width="32" height="86" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"></rect>
          <rect x="456" y="127" width="32" height="86" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"></rect>
        `;
        break;
      case 'futsal':
        svg.innerHTML += `
          <rect width="500" height="340" fill="#0D1A2A"></rect>
          <rect x="12" y="12" width="476" height="316" rx="4" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"></rect>
          <line x1="250" y1="12" x2="250" y2="328" stroke="rgba(255,255,255,0.15)" stroke-width="1.5"></line>
          <circle cx="250" cy="170" r="40" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1.5"></circle>
          <circle cx="250" cy="170" r="3" fill="rgba(255,255,255,0.3)"></circle>
        `;
        break;
      case 'basquete':
        svg.innerHTML += `
          <rect width="500" height="340" fill="#1A0D0A"></rect>
          <rect x="12" y="12" width="476" height="316" rx="4" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"></rect>
          <line x1="250" y1="12" x2="250" y2="328" stroke="rgba(255,255,255,0.15)" stroke-width="1.5"></line>
          <circle cx="250" cy="170" r="30" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1.5"></circle>
        `;
        break;
      case 'handebol':
        svg.innerHTML += `
          <rect width="500" height="340" fill="#0A0D1A"></rect>
          <rect x="12" y="12" width="476" height="316" rx="4" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"></rect>
          <line x1="250" y1="12" x2="250" y2="328" stroke="rgba(255,255,255,0.15)" stroke-width="1.5"></line>
        `;
        break;
      case 'volei':
        svg.innerHTML += `
          <rect width="500" height="340" fill="#0A0A1F"></rect>
          <rect x="12" y="12" width="476" height="316" rx="4" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"></rect>
          <line x1="250" y1="12" x2="250" y2="328" stroke="rgba(255,255,255,0.55)" stroke-width="3"></line>
        `;
        break;
    }

    // Adicionar grupo para jogadores
    const playersGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    playersGroup.setAttribute('id', 'sportPlayers');
    svg.appendChild(playersGroup);
  }

  const info = $('#sportInfo');
  if (info) {
    info.innerHTML = `
      <div>
        <div class="sport-info-name"><span aria-hidden="true">${sport.emoji}</span> ${sport.name}</div>
        <div class="sport-info-desc">${sport.description}</div>
      </div>
      <div class="sport-stats-grid">
        ${sport.stats.map(st => `
          <div class="sport-stat">
            <div class="sport-stat-val">${st.value}</div>
            <div class="sport-stat-label">${st.label}</div>
          </div>`).join('')}
      </div>
      <div>
        <div class="sport-info-section-label">Formações e sistemas</div>
        <div class="sport-formations-row" id="sportFormationsRow">
        </div>
      </div>
    `;
  }

  // Renderizar chips de formações
  const formationsRow = $('#sportFormationsRow');
  if (formationsRow && sport.formationsList) {
    formationsRow.innerHTML = '';
    sport.formationsList.forEach((formation, index) => {
      const chip = document.createElement('button');
      chip.className = `sport-fm-chip ${index === 0 ? 'highlight' : ''}`;
      chip.textContent = formation.name;
      chip.addEventListener('click', () => selectSportFormation(index));
      formationsRow.appendChild(chip);
    });
    // Renderizar formação inicial
    renderSportFormation(0);
  }
}

function selectSportFormation(index) {
  currentFormationIndex = index;
  renderSportFormation(index);
  
  // Atualizar chips
  const chips = $$('.sport-fm-chip');
  chips.forEach((chip, i) => {
    if (i === index) {
      chip.classList.add('highlight');
    } else {
      chip.classList.remove('highlight');
    }
  });
}

function renderSportFormation(index) {
  if (!currentSportData || !currentSportData.formationsList[index]) return;
  const formation = currentSportData.formationsList[index];
  const playersGroup = $('#sportPlayers');
  if (!playersGroup) return;
  playersGroup.innerHTML = '';
  
  formation.players.forEach((player, i) => {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', player.x);
    circle.setAttribute('cy', player.y);
    circle.setAttribute('r', '14');
    circle.setAttribute('fill', '#00C853');
    circle.setAttribute('opacity', '0.92');
    
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', player.x);
    text.setAttribute('y', player.y + 4);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('font-size', '8');
    text.setAttribute('font-family', 'Inter');
    text.setAttribute('font-weight', '700');
    text.setAttribute('fill', '#000');
    text.textContent = player.label;
    
    playersGroup.appendChild(circle);
    playersGroup.appendChild(text);
  });
}

/**
 * Demo Tabs
 */
function initTabs() {
  $$('.demo-tab').forEach(tab => {
    tab.addEventListener('click', () => switchDemo(tab.dataset.tab));
  });
}

function switchDemo(tabName) {
  $$('.demo-panel').forEach(panel => panel.classList.remove('active'));
  $$('.demo-tab').forEach(tab => {
    tab.classList.remove('active');
    tab.setAttribute('aria-selected', 'false');
  });

  $(`#dp-${tabName}`).classList.add('active');
  const activeTab = $(`.demo-tab[data-tab="${tabName}"]`);
  activeTab.classList.add('active');
  activeTab.setAttribute('aria-selected', 'true');

  if (tabName === 'quadro') {
    initCanvas();
    // Forçar um resize para garantir que o canvas apareça
    setTimeout(() => {
      const canvas = $('#tacticCanvas');
      if (canvas && canvas._ctx) {
        const container = canvas.parentElement;
        const w = container.clientWidth || 800;
        canvas.width = w;
        canvas.height = Math.round(w * 0.46) || 400;
        drawField(canvas._ctx, canvas.width, canvas.height);
        requestAnimationFrame(() => canvas._drawField());
      }
    }, 100);
  }
  if (tabName === 'biblioteca') initLibrary();
}

/**
 * Formations
 */
function initFormations() {
  const list = $('#formationList');
  if (!list) return;

  formations.forEach((formation, index) => {
    const btn = document.createElement('button');
    btn.className = `formation-btn${index === 0 ? ' active' : ''}`;
    btn.innerHTML = `${formation.name} <span>${formation.tag}</span>`;
    btn.addEventListener('click', (e) => setFormationFn(formation.id, e));
    list.appendChild(btn);
  });
}

/**
 * Canvas / Tactical Board
 */
function initCanvas() {
  if (canvasReady) return;
  canvasReady = true;

  const canvas = $('#tacticCanvas');
  const ctx = canvas.getContext('2d');

  function resizeCanvas() {
    const container = canvas.parentElement;
    const w = container.clientWidth || 800; // Garante tamanho mínimo
    canvas.width = w;
    canvas.height = Math.round(w * 0.46) || 400; // Garante tamanho mínimo
    drawField(ctx, canvas.width, canvas.height);
    // Aguardar um frame para garantir que o canvas está pronto antes de salvar o estado
    requestAnimationFrame(() => saveState());
  }
  resizeCanvas();
  window.addEventListener('resize', debounce(resizeCanvas, 200));

  canvas._drawField = () => drawField(ctx, canvas.width, canvas.height);
  canvas._ctx = ctx;

  // History functions
  function saveState() {
    // Verifica se o canvas tem tamanho válido antes de salvar
    if (canvas.width === 0 || canvas.height === 0) return;
    
    historyIndex++;
    if (historyIndex < history.length) {
      history.length = historyIndex;
    }
    if (history.length >= MAX_HISTORY) {
      history.shift();
      historyIndex--;
    }
    history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
  }

  function undo() {
    if (historyIndex > 0 && history[historyIndex - 1]) {
      historyIndex--;
      ctx.putImageData(history[historyIndex], 0, 0);
    }
  }

  function redo() {
    if (historyIndex < history.length - 1 && history[historyIndex + 1]) {
      historyIndex++;
      ctx.putImageData(history[historyIndex], 0, 0);
    }
  }

  // Save play function
  function saveCurrentPlay() {
    const playName = prompt('Nome da jogada:', 'Minha Jogada');
    if (!playName) return;

    const categorySelect = document.createElement('select');
    categorySelect.innerHTML = `
      <option value="ataque">Ataque</option>
      <option value="defesa">Defesa</option>
      <option value="bola-parada">Bola Parada</option>
    `;
    // Simple category prompt
    const category = prompt('Categoria (ataque/defesa/bola-parada):', 'ataque') || 'ataque';
    
    // Save canvas as data URL
    const canvasData = canvas.toDataURL('image/png');

    const newPlay = {
      id: generateId(),
      name: playName,
      tag: category,
      tagLabel: category === 'ataque' ? 'Ataque' : category === 'defesa' ? 'Defesa' : 'Bola Parada',
      phase: 'Ataque',
      date: 'Agora',
      favorite: false,
      canvasData: canvasData
    };

    playsStorage.savePlay(newPlay);
    plays.push(newPlay);
    renderLibrary();
    
    alert('Jogada salva na biblioteca!');
  }

  // Toolbar listeners
  $$('.tb-tool[data-tool]').forEach(btn => {
    btn.addEventListener('click', () => setTool(btn.dataset.tool));
  });
  $$('.tb-color[data-color]').forEach(btn => {
    btn.addEventListener('click', () => setColor(btn.dataset.color, btn));
  });
  $('#clearCanvas').addEventListener('click', () => {
    clearCanvas();
    saveState();
  });

  // Undo/Redo listeners
  const undoBtn = $('#tool-undo');
  const redoBtn = $('#tool-redo');
  if (undoBtn) undoBtn.addEventListener('click', undo);
  if (redoBtn) redoBtn.addEventListener('click', redo);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
      e.preventDefault();
      if (e.shiftKey) redo(); else undo();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
      e.preventDefault();
      redo();
    }
  });

  // Save play listener
  $('#savePlay').addEventListener('click', saveCurrentPlay);

  // Export listeners
  const exportPngBtn = $('#export-png');
  const exportJsonBtn = $('#export-json');
  const exportPdfBtn = $('#export-pdf');
  if (exportPngBtn) exportPngBtn.addEventListener('click', () => exportPNG(canvas, 'tacthub-jogada'));
  if (exportJsonBtn) exportJsonBtn.addEventListener('click', () => {
    const data = {
      name: 'Minha Jogada',
      date: new Date().toISOString(),
      sport: currentSport
    };
    exportJSON(data, 'tacthub-jogada');
  });
  if (exportPdfBtn) exportPdfBtn.addEventListener('click', () => exportPDF(canvas, 'tacthub-jogada'));

  // Canvas drawing listeners
  canvas.addEventListener('mousedown', onDown);
  canvas.addEventListener('touchstart', e => { e.preventDefault(); onDown(e); }, { passive: false });
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('touchmove', e => { e.preventDefault(); onMove(e); }, { passive: false });
  canvas.addEventListener('mouseup', () => { if (drawing) { drawing = false; saveState(); } });
  canvas.addEventListener('touchend', () => { if (drawing) { drawing = false; saveState(); } });

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: cx - rect.left, y: cy - rect.top };
  }

  function onDown(e) {
    const pos = getPos(e);
    drawing = true;
    startX = pos.x;
    startY = pos.y;

    if (currentTool === 'player') {
      playerCount++;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = currentColor;
      ctx.fill();
      ctx.fillStyle = '#000';
      ctx.font = 'bold 9px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(`P${playerCount}`, pos.x, pos.y + 3);
      drawing = false;
      saveState();
      return;
    }

    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  }

  function onMove(e) {
    if (!drawing) return;
    const pos = getPos(e);

    if (currentTool === 'draw') {
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    } else if (currentTool === 'arrow') {
      ctx.putImageData(snapshot, 0, 0);
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();

      const angle = Math.atan2(pos.y - startY, pos.x - startX);
      ctx.fillStyle = currentColor;
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.lineTo(pos.x - 14 * Math.cos(angle - 0.4), pos.y - 14 * Math.sin(angle - 0.4));
      ctx.lineTo(pos.x - 14 * Math.cos(angle + 0.4), pos.y - 14 * Math.sin(angle + 0.4));
      ctx.closePath();
      ctx.fill();
    } else if (currentTool === 'erase') {
      ctx.strokeStyle = '#0A1F0F';
      ctx.lineWidth = 20;
      ctx.lineCap = 'round';
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    }
  }
}

function drawField(ctx, w, h) {
  ctx.fillStyle = '#0A1F0F';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(12, 12, w - 24, h - 24);
  ctx.beginPath();
  ctx.moveTo(w / 2, 12);
  ctx.lineTo(w / 2, h - 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, h * 0.15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.strokeRect(12, h * 0.28, w * 0.16, h * 0.44);
  ctx.strokeRect(w - 12 - w * 0.16, h * 0.28, w * 0.16, h * 0.44);
}

function setTool(tool) {
  currentTool = tool;
  $$('.tb-tool[data-tool]').forEach(btn => {
    btn.classList.remove('active');
    btn.setAttribute('aria-pressed', 'false');
  });
  const btn = $(`#tool-${tool}`);
  btn.classList.add('active');
  btn.setAttribute('aria-pressed', 'true');
}

function setColor(color, btn) {
  currentColor = color;
  $$('.tb-color').forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-pressed', 'false');
  });
  btn.classList.add('active');
  btn.setAttribute('aria-pressed', 'true');
}

function clearCanvas() {
  const canvas = $('#tacticCanvas');
  if (canvas._drawField) canvas._drawField();
}

/**
 * Library
 */
let plays = [
  { id: '1', name: 'Escanteio Curto', tag: 'bola-parada', tagLabel: 'Bola Parada', phase: 'Ataque', date: 'Há 2 dias', favorite: false },
  { id: '2', name: 'Pressão Alta', tag: 'ataque', tagLabel: 'Ataque', phase: 'Contra', date: 'Há 3 dias', favorite: false },
  { id: '3', name: 'Bloco Baixo', tag: 'defesa', tagLabel: 'Defesa', phase: 'Def.', date: 'Há 5 dias', favorite: false },
  { id: '4', name: 'Triângulo Meio', tag: 'ataque', tagLabel: 'Ataque', phase: 'Posse', date: 'Há 1 sem', favorite: false },
  { id: '5', name: 'Falta Lateral', tag: 'bola-parada', tagLabel: 'Bola Parada', phase: 'Ataque', date: 'Há 1 sem', favorite: false },
  { id: '6', name: 'Contra-ataque 3x2', tag: 'ataque', tagLabel: 'Ataque', phase: 'Trans.', date: 'Há 2 sem', favorite: false }
];

const descriptions = {
  'Escanteio Curto': 'Cobrança curta para criar superioridade numérica antes do cruzamento.',
  'Pressão Alta': 'Atacantes pressionam a saída adversária forçando erro próximo à área.',
  'Bloco Baixo': 'Defesa compacta para negar espaços e jogar no contra-ataque.',
  'Triângulo Meio': 'Jogadas de passes rápidos no meio-campo para abrir espaços.',
  'Falta Lateral': 'Cobrança de falta lateral com movimentação coordenada.',
  'Contra-ataque 3x2': 'Transição rápida com três atacantes contra dois defensores.'
};

function initLibrary() {
  // Load saved plays
  const savedPlays = playsStorage.getPlays();
  if (savedPlays.length > 0) {
    plays = [...savedPlays];
  } else {
    plays.forEach(p => playsStorage.savePlay(p));
  }

  renderLibrary();

  // Search and filter
  $('#searchPlays').addEventListener('input', debounce(renderLibrary, 200));
  $('#filterCategory').addEventListener('change', renderLibrary);

  // New play button: switch to quadro tático
  $('#newPlayBtn').addEventListener('click', () => {
    switchDemo('quadro');
    // Clear the canvas for a new play
    clearCanvas();
    history = [];
    historyIndex = -1;
  });
}

function renderLibrary() {
  const lib = $('#playLibrary');
  const searchTerm = $('#searchPlays').value.toLowerCase();
  const filterCategory = $('#filterCategory').value;

  const filteredPlays = plays.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm);
    const matchesCategory = filterCategory === 'all' || p.tag === filterCategory;
    return matchesSearch && matchesCategory;
  });

  lib.innerHTML = filteredPlays.map(play => `
    <div class="play-card" data-id="${play.id}">
      <svg class="play-thumb" viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        ${play.canvasData ? `<image href="${play.canvasData}" x="0" y="0" width="200" height="120" preserveAspectRatio="xMidYMid slice"/>` : `
          <rect width="200" height="120" fill="#0A1F0F"/>
          <rect x="4" y="4" width="192" height="112" rx="2" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
        `}
      </svg>
      <div class="play-info">
        <div class="play-name">${play.favorite ? '⭐ ' : ''}${play.name}</div>
        <div class="play-meta">
          <span class="play-tag tag-${play.tag}">${play.tagLabel}</span>
          <span>${play.date}</span>
        </div>
      </div>
      <div class="play-card-actions">
        <button class="pca-btn" type="button" aria-label="Editar" title="Editar" data-action="edit">✏️</button>
        <button class="pca-btn" type="button" aria-label="Favoritar" title="Favoritar" data-action="favorite">${play.favorite ? '★' : '☆'}</button>
        <button class="pca-btn" type="button" aria-label="Duplicar" title="Duplicar" data-action="duplicate">⧉</button>
        <button class="pca-btn" type="button" aria-label="Excluir" title="Excluir" data-action="delete">🗑️</button>
      </div>
    </div>
  `).join('');

  $('#playCount').textContent = filteredPlays.length;

  // Add event listeners to cards
  lib.querySelectorAll('.play-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.play-card-actions')) return;
      $$('.play-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
    });

    card.querySelectorAll('.pca-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = card.dataset.id;
        const play = plays.find(p => p.id === id);
        switch (btn.dataset.action) {
          case 'edit':
            openModal('treinoModal', {
              title: play.name,
              description: descriptions[play.name] || 'Descrição desta jogada',
              category: play.tagLabel,
              phase: play.phase,
              date: play.date
            });
            break;
          case 'favorite':
            toggleFavorite(id);
            break;
          case 'duplicate':
            duplicatePlay(id);
            break;
          case 'delete':
            deletePlay(id);
            break;
        }
      });
    });
  });
}

function toggleFavorite(id) {
  playsStorage.toggleFavorite(id);
  plays = playsStorage.getPlays();
  renderLibrary();
}

function duplicatePlay(id) {
  const play = plays.find(p => p.id === id);
  if (play) {
    const newPlay = {
      ...play,
      id: generateId(),
      name: `${play.name} (Cópia)`,
      date: 'Agora',
      favorite: false
    };
    playsStorage.savePlay(newPlay);
    plays.push(newPlay);
    renderLibrary();
  }
}

function deletePlay(id) {
  playsStorage.deletePlay(id);
  plays = playsStorage.getPlays();
  renderLibrary();
}
