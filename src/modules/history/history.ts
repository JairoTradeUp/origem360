// Templates preservados da referência.
import { state } from "../../mocks/store";
import { renderRegion, escapeHtml, paintIcons } from "../../components/common/region";
import { canEdit, renderStatusBadge, renderSpecialUiState } from "../../components/common/feedback";

export function renderImportHistoryView() {
  const specialStateHtml = renderSpecialUiState('Histórico de Importações');

  return `
    <div class="space-y-5 fade-in">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="dashboard-page-title">Histórico de Importações em Massa</h1>
          <p class="text-sm text-slate-500 mt-0.5">Rastreabilidade completa de lotes processados, logs de rejeição e arquivos originais.</p>
        </div>

        <div class="flex items-center gap-2.5">
          <button onclick="triggerExport('Histórico de Importações', 'XLSX', ${escapeHtml(state.importHistory.length)})" class="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold shadow-2xs transition flex items-center gap-2">
            <i data-lucide="download" class="w-4 h-4 text-slate-500"></i>
            <span>Exportar Histórico</span>
          </button>
          ${canEdit() ? `
            <button onclick="openImportWizard()" class="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm transition flex items-center gap-2">
              <i data-lucide="upload-cloud" class="w-4 h-4"></i>
              <span>Nova Importação</span>
            </button>
          ` : ''}
        </div>
      </div>

      ${specialStateHtml ? specialStateHtml : `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="dashboard-table w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th class="py-3.5 px-4">Data / Hora</th>
                  <th class="py-3.5 px-4">Usuário</th>
                  <th class="py-3.5 px-4">Nome do Arquivo</th>
                  <th class="py-3.5 px-4">Operação</th>
                  <th class="py-3.5 px-4 text-center">Processado</th>
                  <th class="py-3.5 px-4 text-center">Criado</th>
                  <th class="py-3.5 px-4 text-center">Atualizado</th>
                  <th class="py-3.5 px-4 text-center">Rejeitado</th>
                  <th class="py-3.5 px-4">Status</th>
                  <th class="py-3.5 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${state.importHistory.map(imp => `
                  <tr class="hover:bg-slate-50/80 transition">
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <div class="font-semibold text-slate-900">${escapeHtml(imp.data)}</div>
                      <div class="text-[11px] text-slate-400">${escapeHtml(imp.hora)}</div>
                    </td>
                    <td class="py-3.5 px-4 text-slate-600 truncate max-w-[160px]">${escapeHtml(imp.usuario)}</td>
                    <td class="py-3.5 px-4">
                      <div class="font-semibold text-brand-700 flex items-center gap-1.5">
                        <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5 text-emerald-600 flex-shrink-0"></i>
                        <span>${escapeHtml(imp.arquivo)}</span>
                      </div>
                      <div class="text-[10px] text-slate-400">Lote ${escapeHtml(imp.id)}</div>
                    </td>
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <span class="px-2 py-0.5 rounded-md text-[11px] font-semibold ${escapeHtml(imp.tipoOperacao.includes('Inclusão') ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700')}">
                        ${escapeHtml(imp.tipoOperacao)}
                      </span>
                    </td>
                    <td class="py-3.5 px-4 text-center font-bold text-slate-800">${escapeHtml(imp.totalProcessado)}</td>
                    <td class="py-3.5 px-4 text-center font-semibold text-emerald-600">${escapeHtml(imp.totalCriado)}</td>
                    <td class="py-3.5 px-4 text-center font-semibold text-amber-600">${escapeHtml(imp.totalAtualizado)}</td>
                    <td class="py-3.5 px-4 text-center font-semibold ${escapeHtml(imp.totalRejeitado > 0 ? 'text-rose-600' : 'text-slate-400')}">${escapeHtml(imp.totalRejeitado)}</td>
                    <td class="py-3.5 px-4 whitespace-nowrap">${renderStatusBadge(imp.status)}</td>
                    <td class="py-3.5 px-4 text-right whitespace-nowrap">
                      <div class="inline-flex items-center gap-1">
                        <button onclick="openImportDetailModal('${escapeHtml(imp.id)}')" class="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-brand-50 transition" title="Visualizar Detalhes">
                          <i data-lucide="eye" class="w-4 h-4"></i>
                        </button>
                        <button onclick="downloadImport('${escapeHtml(imp.id)}', 'file')" class="p-1.5 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition" title="Baixar Arquivo Enviado">
                          <i data-lucide="file-down" class="w-4 h-4"></i>
                        </button>
                        <button onclick="downloadImport('${escapeHtml(imp.id)}', 'log')" class="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition" title="Baixar Log de Processamento">
                          <i data-lucide="scroll-text" class="w-4 h-4"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    </div>
  `;
}

export function openImportDetailModal(id: string) {
  const imp = state.importHistory.find(i => i.id === id);
  if (!imp) return;
  document.getElementById('impDetailTitle')!.textContent = `Detalhes do Lote ${imp.id} — ${imp.arquivo}`;
  renderRegion(document.getElementById('importDetailBody')!, `
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
      <div class="p-3 rounded-xl bg-slate-50 border border-slate-200">
        <span class="text-slate-500">Processado</span>
        <p class="text-lg font-bold text-slate-900">${escapeHtml(imp.totalProcessado)}</p>
      </div>
      <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
        <span class="text-emerald-700">Criado</span>
        <p class="text-lg font-bold text-emerald-700">${escapeHtml(imp.totalCriado)}</p>
      </div>
      <div class="p-3 rounded-xl bg-amber-50 border border-amber-200">
        <span class="text-amber-700">Atualizado</span>
        <p class="text-lg font-bold text-amber-700">${escapeHtml(imp.totalAtualizado)}</p>
      </div>
      <div class="p-3 rounded-xl bg-rose-50 border border-rose-200">
        <span class="text-rose-700">Rejeitado</span>
        <p class="text-lg font-bold text-rose-700">${escapeHtml(imp.totalRejeitado)}</p>
      </div>
    </div>

    <div class="text-xs space-y-1 text-slate-600">
      <p><strong>Usuário Responsável:</strong> ${escapeHtml(imp.usuario)}</p>
      <p><strong>Data/Hora:</strong> ${escapeHtml(imp.data)} às ${escapeHtml(imp.hora)}</p>
      <p><strong>Tipo de Operação:</strong> ${escapeHtml(imp.tipoOperacao)}</p>
    </div>

    ${imp.detalhesErros.length > 0 ? `
      <div class="space-y-2">
        <h4 class="text-xs font-bold text-rose-700 uppercase">Ocorrências / Linhas Rejeitadas</h4>
        <div class="border border-rose-200 rounded-xl overflow-hidden">
          <table class="w-full text-left text-xs">
            <thead class="bg-rose-50 text-rose-800 font-semibold">
              <tr>
                <th class="py-2 px-3">Linha</th>
                <th class="py-2 px-3">CNPJ</th>
                <th class="py-2 px-3">Campo</th>
                <th class="py-2 px-3">Motivo da Rejeição</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-rose-100">
              ${imp.detalhesErros.map(e => `
                <tr>
                  <td class="py-2 px-3 font-mono">${escapeHtml(e.linha)}</td>
                  <td class="py-2 px-3 font-mono">${escapeHtml(e.cnpj)}</td>
                  <td class="py-2 px-3 font-semibold">${escapeHtml(e.campo)}</td>
                  <td class="py-2 px-3 text-rose-700">${escapeHtml(e.motivo)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    ` : `
      <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
        ✓ Nenhum erro registrado neste lote. Todos os registros foram processados com sucesso.
      </div>
    `}
  `);
  const modal = document.getElementById('importDetailModal')!;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  paintIcons();
}

// =======================================================================
// TELA 04: AUDITORIA GERAL (HISTÓRICO DE ALTERAÇÕES UNIFICADO)
// =======================================================================
export function getFilteredAudit() {
  return state.auditLogs.filter(l => {
    if (state.auditFilters.entidade && l.entidadeTipo !== state.auditFilters.entidade) return false;
    if (state.auditFilters.origem && l.origem !== state.auditFilters.origem) return false;
    return true;
  });
}

export function renderAuditView() {
  const specialStateHtml = renderSpecialUiState('Auditoria Geral');
  const filteredLogs = getFilteredAudit();

  return `
    <div class="space-y-5 fade-in">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="dashboard-page-title">Trilha de Auditoria e Rastreabilidade</h1>
          <p class="text-sm text-slate-500 mt-0.5">Registro imutável de todas as alterações em Companhias, Redes e PDVs (Tela, Importação, Evento e Integração).</p>
        </div>

        <button onclick="triggerExport('Auditoria Geral', 'XLSX', ${escapeHtml(filteredLogs.length)})" class="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold shadow-2xs transition flex items-center gap-2 self-start">
          <i data-lucide="download" class="w-4 h-4 text-slate-500"></i>
          <span>Exportar Auditoria</span>
        </button>
      </div>

      <!-- Filtros Auditoria -->
      <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-wrap items-end gap-4">
        <div class="min-w-[180px]">
          <label class="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Entidade Alterada</label>
          <select onchange="state.auditFilters.entidade=this.value; renderMain()" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl">
            <option value="">Todas as entidades</option>
            <option value="Companhia" ${escapeHtml(state.auditFilters.entidade === 'Companhia' ? 'selected' : '')}>Companhia</option>
            <option value="Rede" ${escapeHtml(state.auditFilters.entidade === 'Rede' ? 'selected' : '')}>Rede</option>
            <option value="PDV" ${escapeHtml(state.auditFilters.entidade === 'PDV' ? 'selected' : '')}>PDV</option>
          </select>
        </div>
        <div class="min-w-[180px]">
          <label class="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Origem da Alteração</label>
          <select onchange="state.auditFilters.origem=this.value; renderMain()" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl">
            <option value="">Todas as origens</option>
            <option value="Tela" ${escapeHtml(state.auditFilters.origem === 'Tela' ? 'selected' : '')}>Tela</option>
            <option value="Importação" ${escapeHtml(state.auditFilters.origem === 'Importação' ? 'selected' : '')}>Importação</option>
            <option value="Processo Automático" ${escapeHtml(state.auditFilters.origem === 'Processo Automático' ? 'selected' : '')}>Processo Automático</option>
            <option value="Evento" ${escapeHtml(state.auditFilters.origem === 'Evento' ? 'selected' : '')}>Evento</option>
            <option value="Integração" ${escapeHtml(state.auditFilters.origem === 'Integração' ? 'selected' : '')}>Integração</option>
          </select>
        </div>
        <button onclick="state.auditFilters={entidade:'', origem:''}; renderMain()" class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100">
          Limpar Filtros
        </button>
      </div>

      ${specialStateHtml ? specialStateHtml : `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="dashboard-table w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th class="py-3.5 px-4">Data / Hora</th>
                  <th class="py-3.5 px-4">Tipo de Entidade</th>
                  <th class="py-3.5 px-4">Entidade Alterada</th>
                  <th class="py-3.5 px-4">Campo Alterado</th>
                  <th class="py-3.5 px-4">Valor Anterior</th>
                  <th class="py-3.5 px-4">Valor Novo</th>
                  <th class="py-3.5 px-4">Usuário Responsável</th>
                  <th class="py-3.5 px-4">Origem</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${filteredLogs.map(log => `
                  <tr class="hover:bg-slate-50/80 transition">
                    <td class="py-3.5 px-4 whitespace-nowrap text-slate-600 font-medium">${escapeHtml(log.data)} <span class="text-slate-400">${escapeHtml(log.hora)}</span></td>
                    <td class="py-3.5 px-4">
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase ${escapeHtml(log.entidadeTipo === 'Companhia' ? 'bg-indigo-50 text-indigo-700' : log.entidadeTipo === 'Rede' ? 'bg-purple-50 text-purple-700' : 'bg-sky-50 text-sky-700')}">${escapeHtml(log.entidadeTipo)}</span>
                    </td>
                    <td class="py-3.5 px-4 font-semibold text-slate-900">${escapeHtml(log.entidadeNome)}</td>
                    <td class="py-3.5 px-4 font-semibold text-slate-700">${escapeHtml(log.campo)}</td>
                    <td class="py-3.5 px-4 text-rose-600 line-through">${escapeHtml(log.valorAnterior)}</td>
                    <td class="py-3.5 px-4 text-emerald-700 font-semibold">${escapeHtml(log.valorNovo)}</td>
                    <td class="py-3.5 px-4 text-slate-600">${escapeHtml(log.usuario)}</td>
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">${escapeHtml(log.origem)}</span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    </div>
  `;
}
