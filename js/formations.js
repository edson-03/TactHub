/**
 * TACTHUB - FORMATIONS.JS
 * Gerenciamento de formações táticas
 */

import { $, $$ } from './utils.js';

let formationsData = [];

/**
 * Carrega formações do arquivo JSON
 */
export const loadFormations = async () => {
  try {
    const response = await fetch('../data/formations.json');
    const data = await response.json();
    formationsData = data.formations;
    return formationsData;
  } catch (error) {
    console.error('Erro ao carregar formações:', error);
    // Fallback para dados padrão
    return [
      {
        id: '433',
        name: '4-3-3',
        tag: 'Posse e pressão',
        players: [
          { x: 36, y: 170, label: 'GK' },
          { x: 110, y: 80, label: 'RB' },
          { x: 110, y: 133, label: 'CB' },
          { x: 110, y: 207, label: 'CB' },
          { x: 110, y: 260, label: 'LB' },
          { x: 210, y: 100, label: 'RM' },
          { x: 210, y: 170, label: 'CM' },
          { x: 210, y: 240, label: 'LM' },
          { x: 330, y: 80, label: 'RW' },
          { x: 355, y: 170, label: 'ST' },
          { x: 330, y: 260, label: 'LW' }
        ]
      }
    ];
  }
};

/**
 * Renderiza jogadores no SVG
 * @param {Array} players - Lista de jogadores
 * @param {string} color - Cor dos jogadores
 */
export const renderPlayers = (players, color = '#00C853') => {
  const group = $('#fmPlayers');
  if (!group) return;
  group.innerHTML = '';

  players.forEach((player, index) => {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', player.x);
    circle.setAttribute('cy', player.y);
    circle.setAttribute('r', '14');
    circle.setAttribute('fill', color);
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

    group.appendChild(circle);
    group.appendChild(text);
  });
};

/**
 * Seleciona e renderiza uma formação
 * @param {string} formationId - ID da formação
 * @param {Event} event - Evento de clique
 */
export const setFormation = (formationId, event) => {
  const formation = formationsData.find(f => f.id === formationId);
  if (!formation) return;

  // Atualiza título e tag
  $('#fp-name').textContent = formation.name;
  $('#fp-tag').textContent = formation.tag;
  $('#formation-svg').setAttribute(
    'aria-label',
    `Visualização da formação ${formation.name} (${formation.tag}) no campo`
  );

  // Atualiza botões ativos
  $$('.formation-btn').forEach(btn => btn.classList.remove('active'));
  if (event) event.currentTarget.classList.add('active');

  // Renderiza jogadores com animação
  const group = $('#fmPlayers');
  group.innerHTML = '';

  formation.players.forEach((player, index) => {
    setTimeout(() => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', player.x);
      circle.setAttribute('cy', player.y);
      circle.setAttribute('r', '0');
      circle.setAttribute('fill', '#00C853');
      circle.setAttribute('opacity', '0.92');
      circle.style.transition = 'r 0.3s ease';

      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', player.x);
      text.setAttribute('y', player.y + 4);
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-size', '8');
      text.setAttribute('font-family', 'Inter');
      text.setAttribute('font-weight', '700');
      text.setAttribute('fill', '#000');
      text.textContent = player.label;

      group.appendChild(circle);
      group.appendChild(text);

      requestAnimationFrame(() => setTimeout(() => circle.setAttribute('r', '14'), 16));
    }, index * 60);
  });
};

export default {
  loadFormations,
  renderPlayers,
  setFormation
};
