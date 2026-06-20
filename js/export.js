/**
 * TACTHUB - EXPORT.JS
 * Módulo de exportação para PNG, JSON e PDF
 */

/**
 * Exporta o canvas como imagem PNG
 * @param {HTMLCanvasElement} canvas - Elemento canvas
 * @param {string} filename - Nome do arquivo (sem extensão)
 */
export function exportPNG(canvas, filename = 'tacthub-jogada') {
  try {
    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    return true;
  } catch (error) {
    console.error('Erro ao exportar PNG:', error);
    return false;
  }
}

/**
 * Exporta dados como JSON
 * @param {Object} data - Dados para exportar
 * @param {string} filename - Nome do arquivo (sem extensão)
 */
export function exportJSON(data, filename = 'tacthub-dados') {
  try {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${filename}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    return true;
  } catch (error) {
    console.error('Erro ao exportar JSON:', error);
    return false;
  }
}

/**
 * Exporta como PDF (placeholder - requer jsPDF em produção)
 * @param {HTMLCanvasElement} canvas - Elemento canvas
 * @param {string} filename - Nome do arquivo (sem extensão)
 */
export function exportPDF(canvas, filename = 'tacthub-jogada') {
  try {
    // Aviso: Para produção, instale jsPDF com npm install jspdf
    console.log('📄 Exportação PDF: Requer biblioteca jsPDF');

    // Fallback: exportar PNG como alternativa
    alert('Para exportar PDF, instale a biblioteca jsPDF. Como alternativa, exporte como PNG!');
    return exportPNG(canvas, filename);
  } catch (error) {
    console.error('Erro ao exportar PDF:', error);
    return false;
  }
}

export default {
  exportPNG,
  exportJSON,
  exportPDF
};
