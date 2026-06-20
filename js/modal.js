/**
 * TACTHUB - MODAL.JS
 * Gerenciamento de modais
 */

import { $, $$ } from './utils.js';

/**
 * Abre um modal
 * @param {string} modalId - ID do modal
 * @param {Object} data - Dados para preencher o modal
 */
export const openModal = (modalId, data = {}) => {
  const modal = $(`#${modalId}`);
  if (!modal) return;

  // Preencher modal com dados (se for o modal de treino)
  if (modalId === 'treinoModal') {
    const { title, description, category, phase, date } = data;
    $('#modalTitulo').textContent = title || '';
    $('#modalDescricao').textContent = description || '';
    $('#modalCategoria').textContent = category || '';
    $('#modalFase').textContent = phase || '';
    $('#modalData').textContent = date || '';
  }

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
};

/**
 * Fecha um modal
 * @param {string} modalId - ID do modal
 */
export const closeModal = (modalId) => {
  const modal = $(`#${modalId}`);
  if (!modal) return;

  modal.classList.remove('open');
  document.body.style.overflow = '';
};

/**
 * Inicializa listeners de modal
 */
export const initModals = () => {
  // Fechar modal ao clicar no botão de fechar
  $$('.modal-close-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-overlay');
      if (modal) closeModal(modal.id);
    });
  });

  // Fechar modal ao clicar no overlay
  $$('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay.id);
      }
    });
  });

  // Fechar modal com a tecla Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const openModal = $$('.modal-overlay.open')[0];
      if (openModal) closeModal(openModal.id);
    }
  });
};

export default {
  openModal,
  closeModal,
  initModals
};
