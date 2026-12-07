import { downloadBlob, downloadTable, type Table } from '../../components/common/spreadsheets';
import { canEdit, getCurrentTimestamp, registerAudit, showToast } from '../../components/common/feedback';
import { saveMocks, state } from '../../mocks/store';
import { getFilteredCompanies } from '../companies-networks/companies';
import { getFilteredPdvs } from '../pdvs/pdvs';
import { pdvColumns, pdvValues } from '../pdvs/columns';
import { getFilteredAudit } from './history';

function exportTable(moduleName: string): Table {
  switch (moduleName) {
    case 'Companhias e Redes':
      return {
        headers: ['Companhia', 'Rede', 'CNPJ', 'Nome Corporativo', 'Canal', 'Status', 'Criado em', 'Última alteração'],
        rows: getFilteredCompanies().map((r: typeof state.companiesNetworks[number]) =>
          [r.companhia.nome, r.rede.nome, r.rede.cnpj, r.rede.nomeCorporativo, r.canais.join(', '), r.status, r.criadoEm, r.ultimaAlteracao])
      };
    case 'PDVs':
      return {
        headers: [...pdvColumns, 'Criado em', 'Última alteração', 'Usuário da última alteração'],
        rows: getFilteredPdvs().map((r: typeof state.pdvs[number]) => [...pdvValues(r), r.criadoEm, r.ultimaAlteracao, r.usuarioUltimaAlteracao])
      };
    case 'Histórico de Importações':
      return {
        headers: ['Lote', 'Data', 'Hora', 'Usuário', 'Nome do arquivo', 'Operação', 'Total processado', 'Total criado', 'Total atualizado', 'Total rejeitado', 'Status'],
        rows: state.importHistory.map(r => [r.id, r.data, r.hora, r.usuario, r.arquivo, r.tipoOperacao, r.totalProcessado, r.totalCriado, r.totalAtualizado, r.totalRejeitado, r.status])
      };
    default:
      return {
        headers: ['Entidade', 'Identificação', 'Campo alterado', 'Valor anterior', 'Valor novo', 'Usuário', 'Data', 'Hora', 'Origem'],
        rows: getFilteredAudit().map((r: typeof state.auditLogs[number]) => [r.entidadeTipo, r.entidadeNome, r.campo, r.valorAnterior, r.valorNovo, r.usuario, r.data, r.hora, r.origem])
      };
  }
}

export async function triggerExport(moduleName: string, format: 'XLSX' | 'CSV') {
  const table = exportTable(moduleName);
  const ts = getCurrentTimestamp();
  const filename = `${moduleName.toLowerCase()}_${ts.data.replaceAll('/', '')}.${format.toLowerCase()}`;
  try {
    await downloadTable(filename, format, table);
    const audited = canEdit();
    if (audited) {
      registerAudit(moduleName, 0, `Exportação (${table.rows.length} registros)`, `Formato ${format}`, '—', `Arquivo ${filename}`, 'Tela');
      saveMocks();
    }
    showToast(`Exportação ${format} Concluída`, `${table.rows.length} registro(s) filtrados de "${moduleName}" exportados com sucesso${audited ? ' e registrados na auditoria' : ''}.`);
  } catch {
    showToast('Falha na Exportação', 'Não foi possível gerar o arquivo.', 'error');
  }
}

const uploaded = new Map<string, Promise<Blob>>();
const fileKey = (id: string) => `origem360.upload.${id}`;

export function rememberUpload(id: string, file: Blob | Promise<Blob>) {
  const pending = Promise.resolve(file);
  uploaded.set(id, pending);
  void pending.then(blob => {
    if (uploaded.get(id) !== pending) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (uploaded.get(id) !== pending) return;
      try { localStorage.setItem(fileKey(id), String(reader.result)); } catch { /* Retain in memory. */ }
    };
    reader.readAsDataURL(blob);
  }).catch(() => {
    if (uploaded.get(id) === pending) uploaded.delete(id);
  });
}

export function clearUploads() {
  uploaded.clear();
  try {
    Object.keys(localStorage).filter(key => key.startsWith('origem360.upload.')).forEach(key => localStorage.removeItem(key));
  } catch { /* Storage is optional. */ }
}

export async function downloadImport(id: string, kind: 'file' | 'log') {
  const item = state.importHistory.find(r => r.id === id);
  if (!item) return;
  try {
    if (kind === 'log') {
      const lines = [
        `Lote: ${id}`, `Arquivo: ${item.arquivo}`, `Usuário: ${item.usuario}`, `Data: ${item.data} ${item.hora}`,
        `Operação: ${item.tipoOperacao}`, `Status: ${item.status}`,
        `Processados: ${item.totalProcessado} | Criados: ${item.totalCriado} | Atualizados: ${item.totalAtualizado} | Rejeitados: ${item.totalRejeitado}`,
        '', ...item.detalhesErros.map(e => `Linha ${e.linha} | ${e.cnpj} | ${e.campo} | ${e.motivo}`)
      ];
      downloadBlob(`log_${id}.txt`, new Blob([lines.join('\r\n')], { type: 'text/plain;charset=utf-8' }));
      return;
    }
    let file = await uploaded.get(id);
    if (!file) {
      const stored = localStorage.getItem(fileKey(id));
      if (stored) file = await (await fetch(stored)).blob();
    }
    if (file) {
      downloadBlob(item.arquivo, file);
    } else if (!item.arquivoReal) {
      await downloadTable(item.arquivo, 'XLSX', {
        headers: ['Lote simulado', 'Arquivo', 'Data', 'Operação', 'Total processado'],
        rows: [[item.id, item.arquivo, item.data, item.tipoOperacao, item.totalProcessado]]
      });
    } else {
      showToast('Arquivo Indisponível', 'O arquivo enviado excedeu o espaço disponível para persistência no navegador.', 'warning');
    }
  } catch {
    showToast('Falha no Download', 'Não foi possível gerar o arquivo.', 'error');
  }
}

