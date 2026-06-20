/**
 * TACTHUB - STORAGE.JS
 * Gerenciamento de persistência via localStorage
 */

const STORAGE_KEYS = {
  PLAYS: 'tacthub_plays',
  FORMATIONS: 'tacthub_formations',
  TEAMS: 'tacthub_teams'
};

/**
 * Obtém dados do localStorage
 * @param {string} key - Chave de armazenamento
 * @param {any} defaultValue - Valor padrão caso a chave não exista
 * @returns {any} Dados armazenados
 */
const get = (key, defaultValue = []) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Erro ao recuperar ${key}:`, error);
    return defaultValue;
  }
};

/**
 * Salva dados no localStorage
 * @param {string} key - Chave de armazenamento
 * @param {any} data - Dados a serem armazenados
 */
const set = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Erro ao salvar ${key}:`, error);
  }
};

/**
 * Gerenciamento de jogadas
 */
export const playsStorage = {
  /**
   * Obtém todas as jogadas
   * @returns {Array} Lista de jogadas
   */
  getPlays: () => get(STORAGE_KEYS.PLAYS),

  /**
   * Salva uma nova jogada
   * @param {Object} play - Dados da jogada
   * @returns {Object} Jogada salva com ID
   */
  savePlay: (play) => {
    const plays = get(STORAGE_KEYS.PLAYS);
    const newPlay = {
      id: '_' + Math.random().toString(36).substr(2, 9),
      ...play,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      favorite: false
    };
    plays.push(newPlay);
    set(STORAGE_KEYS.PLAYS, plays);
    return newPlay;
  },

  /**
   * Atualiza uma jogada existente
   * @param {string} id - ID da jogada
   * @param {Object} updates - Dados a serem atualizados
   * @returns {Object|null} Jogada atualizada ou null
   */
  updatePlay: (id, updates) => {
    const plays = get(STORAGE_KEYS.PLAYS);
    const index = plays.findIndex(p => p.id === id);
    if (index !== -1) {
      plays[index] = {
        ...plays[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      set(STORAGE_KEYS.PLAYS, plays);
      return plays[index];
    }
    return null;
  },

  /**
   * Exclui uma jogada
   * @param {string} id - ID da jogada
   * @returns {boolean} True se excluída com sucesso
   */
  deletePlay: (id) => {
    const plays = get(STORAGE_KEYS.PLAYS);
    const filteredPlays = plays.filter(p => p.id !== id);
    set(STORAGE_KEYS.PLAYS, filteredPlays);
    return filteredPlays.length < plays.length;
  },

  /**
   * Alterna favorito de uma jogada
   * @param {string} id - ID da jogada
   * @returns {Object|null} Jogada atualizada ou null
   */
  toggleFavorite: (id) => {
    const plays = get(STORAGE_KEYS.PLAYS);
    const index = plays.findIndex(p => p.id === id);
    if (index !== -1) {
      plays[index].favorite = !plays[index].favorite;
      plays[index].updatedAt = new Date().toISOString();
      set(STORAGE_KEYS.PLAYS, plays);
      return plays[index];
    }
    return null;
  }
};

/**
 * Gerenciamento de formações
 */
export const formationsStorage = {
  /**
   * Obtém todas as formações
   * @returns {Array} Lista de formações
   */
  getFormations: () => get(STORAGE_KEYS.FORMATIONS),

  /**
   * Salva uma nova formação
   * @param {Object} formation - Dados da formação
   * @returns {Object} Formação salva com ID
   */
  saveFormation: (formation) => {
    const formations = get(STORAGE_KEYS.FORMATIONS);
    const newFormation = {
      id: '_' + Math.random().toString(36).substr(2, 9),
      ...formation,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    formations.push(newFormation);
    set(STORAGE_KEYS.FORMATIONS, formations);
    return newFormation;
  }
};

export default {
  playsStorage,
  formationsStorage
};
