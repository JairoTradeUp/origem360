// Templates preservados da referência.
import { sampleInclusions } from "../../mocks/import-sample";
import { pdvColumns, pdvValues } from "./columns";
import { validateBatch, auditPdvChanges, type InputRow, type ValidationRow } from "./batch";
import { downloadTable, readWorkbook, workbookBlob } from "../../components/common/spreadsheets";
import { rememberUpload } from "../history/exports";
import { state } from "../../mocks/store";
import { renderRegion, escapeHtml, paintIcons } from "../../components/common/region";
import { renderMain } from "../../components/layout/navigation";
import { canEdit, getCurrentTimestamp, getCurrentUserEmail, showToast, registerAudit } from "../../components/common/feedback";

const inclusionLabel = 'Inclusão em Massa';
const defaultScopes = ['Cadastral', 'Status', 'Canal', 'Agência', 'Regional', 'Operadora'];

const emptyWizard = () => ({
  step: 1,
  operationType: inclusionLabel as string,
  updateScopes: [...defaultScopes],
  fileName: '',
  fileUploaded: false,
  source: null as File | null,
  uploadToken: 0,
  rows: [] as InputRow[],
  validation: [] as ValidationRow[]
});
export let importWizardState = emptyWizard();

export function changeImportOperation(operation: string) {
  if (operation === importWizardState.operationType) return;
  importWizardState.operationType = operation;
  Object.assign(importWizardState, { fileName: '', fileUploaded: false, source: null, rows: [], validation: [] });
  renderImportWizard();
}

export function openImportWizard() {
  if (!canEdit()) return;
  importWizardState = emptyWizard();
  const modal = document.getElementById('importWizardModal')!;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  renderImportWizard();
}

export function closeImportWizard() {
  importWizardState.uploadToken++;
  const modal = document.getElementById('importWizardModal')!;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

export function renderImportWizard() {
  const steps = [
    { num: 1, title: 'Operação & Modelo' },
    { num: 2, title: 'Upload XLSX' },
    { num: 3, title: 'Validação' },
    { num: 4, title: 'Resumo & Confirmar' }
  ];

  renderRegion(document.getElementById('importStepperHeader')!, steps.map(s => {
    const active = s.num === importWizardState.step;
    const done = s.num < importWizardState.step;
    return `
      <div class="flex items-center gap-2 p-2 rounded-xl border ${escapeHtml(active ? 'border-brand-500 bg-brand-50/60' : done ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200 bg-slate-50/50')}">
        <div class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${escapeHtml(active ? 'bg-brand-600 text-white' : done ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600')}">
          ${escapeHtml(done ? '✓' : s.num)}
        </div>
        <span class="text-xs font-semibold truncate ${escapeHtml(active ? 'text-brand-800' : done ? 'text-emerald-800' : 'text-slate-500')}">${escapeHtml(s.title)}</span>
      </div>
    `;
  }).join(''));

  const body = document.getElementById('importWizardBody')!;
  const isInclusion = importWizardState.operationType === 'Inclusão em Massa';
  const total = importWizardState.validation.length;
  const rejected = importWizardState.validation.filter(row => row.status === 'Erro').length;
  const warnings = importWizardState.validation.filter(row => row.status === 'Aviso').length;
  const valid = total - rejected;

  if (importWizardState.step === 1) {
    renderRegion(body, `
      <div class="space-y-5 text-xs">
        <div>
          <h3 class="text-sm font-bold text-slate-900">1. Identifique o Tipo de Operação em Massa</h3>
          <p class="text-slate-500 mt-0.5">Escolha claramente se deseja criar novos PDVs ou atualizar registros já existentes na base.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div onclick="changeImportOperation('Inclusão em Massa')" class="cursor-pointer p-4 rounded-2xl border-2 transition ${escapeHtml(isInclusion ? 'border-brand-600 bg-brand-50/50' : 'border-slate-200 hover:border-slate-300')}">
            <div class="flex items-center justify-between mb-2">
              <span class="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-bold">INCLUSÃO</span>
              <div class="w-5 h-5 rounded-full border flex items-center justify-center ${escapeHtml(isInclusion ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300')}">${escapeHtml(isInclusion ? '✓' : '')}</div>
            </div>
            <h4 class="text-sm font-bold text-slate-900">Criação em Massa de Novos PDVs</h4>
            <p class="text-slate-500 mt-1 leading-relaxed">Insere novos pontos de venda vinculados às redes existentes, validando CNPJ único e regras de Claro/TIM.</p>
          </div>

          <div onclick="changeImportOperation('Atualização em Massa')" class="cursor-pointer p-4 rounded-2xl border-2 transition ${escapeHtml(!isInclusion ? 'border-amber-500 bg-amber-50/40' : 'border-slate-200 hover:border-slate-300')}">
            <div class="flex items-center justify-between mb-2">
              <span class="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 font-bold">ATUALIZAÇÃO</span>
              <div class="w-5 h-5 rounded-full border flex items-center justify-center ${escapeHtml(!isInclusion ? 'border-amber-600 bg-amber-600 text-white' : 'border-slate-300')}">${escapeHtml(!isInclusion ? '✓' : '')}</div>
            </div>
            <h4 class="text-sm font-bold text-slate-900">Atualização Cadastral em Lote</h4>
            <p class="text-slate-500 mt-1 leading-relaxed">Atualiza dados cadastrais, status, canal, agência, regional ou operadoras habilitadas a partir do CNPJ/ID do PDV.</p>
          </div>
        </div>

        ${!isInclusion ? `
          <div class="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2">
            <span class="font-bold text-amber-900">Escopos de Atualização Permitidos neste Lote:</span>
            <div class="flex flex-wrap gap-2 pt-1">
              ${['Atualização cadastral', 'Atualização de status', 'Atualização de canal', 'Atualização de agência', 'Atualização de regional', 'Atualização de operadora'].map(sc => `
                <span class="px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-amber-900 font-medium">✓ ${escapeHtml(sc)}</span>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 class="text-sm font-bold text-slate-900">Etapa 01 — Download de Template Oficial</h4>
            <p class="text-slate-500 mt-0.5">Utilize a planilha padrão (.XLSX) com as colunas obrigatórias de Rede, Endereço, Claro e TIM.</p>
          </div>
          <button type="button" onclick="downloadTemplateXlsx()" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-2xs transition flex items-center gap-2 whitespace-nowrap">
            <i data-lucide="file-spreadsheet" class="w-4 h-4"></i>
            <span>Baixar Modelo (.XLSX)</span>
          </button>
        </div>
      </div>
    `);
  } else if (importWizardState.step === 2) {
    renderRegion(body, `
      <div class="space-y-4 text-xs">
        <div class="flex items-center justify-between">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Etapa 02 — Upload do Arquivo (.XLSX)</h3>
            <p class="text-slate-500">Operação selecionada: <strong class="${escapeHtml(isInclusion ? 'text-emerald-700' : 'text-amber-700')}">${escapeHtml(importWizardState.operationType)}</strong></p>
          </div>
          <button type="button" onclick="simulateFileUpload()" class="px-3.5 py-2 rounded-xl bg-brand-50 text-brand-700 border border-brand-200 hover:bg-brand-100 font-semibold flex items-center gap-1.5">
            <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
            <span>Simular Carregamento de Planilha</span>
          </button>
        </div>

        <input type="file" class="hidden" id="xlsxUpload" accept=".xlsx" onchange="loadImportFile(this.files[0])" />
        <div role="button" tabindex="0" onclick="document.getElementById('xlsxUpload').click()" onkeydown="if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); this.click(); }" ondragover="event.preventDefault()" ondrop="event.preventDefault(); loadImportFile(event.dataTransfer.files[0])" class="cursor-pointer border-2 border-dashed ${escapeHtml(importWizardState.fileUploaded ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-300 hover:border-brand-400 bg-slate-50')} rounded-2xl p-10 text-center transition">
          ${importWizardState.fileUploaded ? `
            <div class="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <i data-lucide="file-check-2" class="w-6 h-6"></i>
            </div>
            <p class="text-sm font-bold text-slate-900">${escapeHtml(importWizardState.fileName)}</p>
            <p class="text-slate-500 mt-1">Arquivo validado estruturalmente (XLSX • ${importWizardState.source ? Math.max(1, Math.round(importWizardState.source.size / 1024)) : 48} KB • ${importWizardState.rows.length} linhas de dados)</p>
            <span class="inline-block mt-3 text-brand-600 font-semibold underline">Clique para substituir o arquivo</span>
          ` : `
            <div class="w-12 h-12 rounded-2xl bg-brand-100 text-brand-600 flex items-center justify-center mx-auto mb-3">
              <i data-lucide="upload-cloud" class="w-6 h-6"></i>
            </div>
            <p class="text-sm font-bold text-slate-900">Arraste e solte sua planilha .XLSX aqui</p>
            <p class="text-slate-500 mt-1">ou clique para selecionar do seu computador (Suporta lotes de dezenas de milhares de PDVs)</p>
          `}
        </div>
      </div>
    `);
  } else if (importWizardState.step === 3) {
    renderRegion(body, `
      <div class="space-y-4 text-xs">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 class="text-sm font-bold text-slate-900">Etapa 03 — Validação Prévia do Lote</h3>
            <p class="text-slate-500">Arquivo: <strong>${escapeHtml(importWizardState.fileName)}</strong> • Modo: <strong>${escapeHtml(importWizardState.operationType)}</strong></p>
          </div>
          <button type="button" onclick="exportValidationErrors()" class="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 font-semibold flex items-center gap-1.5">
            <i data-lucide="download" class="w-3.5 h-3.5"></i>
            <span>Exportar Erros (.XLSX)</span>
          </button>
        </div>

        <!-- Cards de Validação -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <span class="text-slate-500 font-medium">Quantidade Registros</span>
            <p class="text-xl font-bold text-slate-900 mt-0.5">${total}</p>
          </div>
          <div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <span class="text-emerald-700 font-medium">Sucesso</span>
            <p class="text-xl font-bold text-emerald-700 mt-0.5">${valid - warnings}</p>
          </div>
          <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
            <span class="text-amber-700 font-medium">Avisos</span>
            <p class="text-xl font-bold text-amber-700 mt-0.5">${warnings}</p>
          </div>
          <div class="p-3.5 rounded-xl bg-rose-50 border border-rose-200">
            <span class="text-rose-700 font-medium">Erros (Rejeitados)</span>
            <p class="text-xl font-bold text-rose-700 mt-0.5">${rejected}</p>
          </div>
        </div>

        <!-- Tabela Detalhada de Validação -->
        <div class="border border-slate-200 rounded-xl overflow-hidden">
          <table class="w-full text-left">
            <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase">
              <tr>
                <th class="py-2 px-3">Linha</th>
                <th class="py-2 px-3">PDV / CNPJ</th>
                <th class="py-2 px-3">Status Validação</th>
                <th class="py-2 px-3">Diagnóstico</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
                ${importWizardState.validation.slice(0, 100).map(row => {
                  const color = row.status === 'Erro' ? 'bg-rose-100 text-rose-700' : row.status === 'Aviso' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700';
                  return `
                    <tr class="${row.status === 'Erro' ? 'bg-rose-50/40' : ''}">
                      <td class="py-2 px-3 font-mono">${String(row.line).padStart(2, '0')}</td>
                      <td class="py-2 px-3 font-semibold">${escapeHtml(row.name)} • ${escapeHtml(row.cnpj)}</td>
                      <td class="py-2 px-3"><span class="px-2 py-0.5 rounded font-semibold ${color}">${row.status}</span></td>
                      <td class="py-2 px-3 text-slate-600">${escapeHtml(row.message)}</td>
                    </tr>
                  `;
                }).join('')}
                </tbody>
          </table>
        </div>
      </div>
    `);
  } else if (importWizardState.step === 4) {
    renderRegion(body, `
      <div class="space-y-4 text-xs">
        <div class="p-4 rounded-2xl bg-brand-50 border border-brand-200 flex items-center gap-3">
          <i data-lucide="shield-alert" class="w-6 h-6 text-brand-600 flex-shrink-0"></i>
          <div>
            <h4 class="text-sm font-bold text-brand-950">Etapa 04 — Resumo e Confirmação Final</h4>
            <p class="text-brand-800 mt-0.5">Operação: <strong>${escapeHtml(importWizardState.operationType)}</strong> • Os ${valid} registros válidos serão efetivados imediatamente na base de PDVs e registrados na Auditoria.</p>
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <span class="text-slate-500 font-semibold uppercase text-[10px]">Total Processado</span>
            <p class="text-2xl font-bold text-slate-900 mt-1">${total}</p>
          </div>
          <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
            <span class="text-emerald-700 font-semibold uppercase text-[10px]">Total Criado</span>
            <p class="text-2xl font-bold text-emerald-700 mt-1">${escapeHtml(isInclusion ? valid : 0)}</p>
          </div>
          <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center">
            <span class="text-amber-700 font-semibold uppercase text-[10px]">Total Atualizado</span>
            <p class="text-2xl font-bold text-amber-700 mt-1">${escapeHtml(!isInclusion ? valid : 0)}</p>
          </div>
          <div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-center">
            <span class="text-rose-700 font-semibold uppercase text-[10px]">Total Rejeitado</span>
            <p class="text-2xl font-bold text-rose-700 mt-1">${rejected}</p>
          </div>
        </div>
      </div>
    `);
  }

  document.getElementById('impPrevBtn')!.style.visibility = importWizardState.step === 1 ? 'hidden' : 'visible';
  const nextBtn = document.getElementById('impNextBtn')!;
  if (importWizardState.step === 4) {
    renderRegion(nextBtn, `<i data-lucide="check-circle-2" class="w-4 h-4"></i><span>Confirmar Processamento</span>`);
    nextBtn.className = 'px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition flex items-center gap-2';
  } else {
    renderRegion(nextBtn, `<span>Continuar</span><i data-lucide="arrow-right" class="w-4 h-4"></i>`);
    nextBtn.className = 'px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm transition flex items-center gap-2';
  }
  paintIcons();
}

export async function downloadTemplateXlsx() {
  if (!canEdit()) return;
  const inclusion = importWizardState.operationType === inclusionLabel;
  const slug = inclusion ? 'inclusao' : 'atualizacao';
  const fields = new Set<string>(['CNPJ']);
  const scopes: Record<string, string[]> = {
    Cadastral: ['Rede', 'Nome', 'Razão Social', 'CEP', 'Endereço', 'Número', 'Cidade', 'UF'],
    Status: ['Status'], Canal: ['Canal'], Agência: ['Agência'],
    Regional: ['Regional Claro', 'Regional TIM'], Operadora: ['Operadoras', 'Código Claro', 'Loja Habitada', 'CustCode']
  };
  for (const scope of importWizardState.updateScopes) for (const field of scopes[scope] ?? []) fields.add(field);
  const headers = inclusion ? [...pdvColumns] : pdvColumns.filter(column => fields.has(column));
  const filename = `template_pdvs_${slug}_origem360.xlsx`;
  try {
    await downloadTable(filename, 'XLSX', { headers, rows: [] });
    showToast('Template Baixado', `Modelo padrão "${filename}" baixado com sucesso.`);
  } catch {
    showToast('Falha no Download', 'Não foi possível gerar o modelo.', 'error');
  }
}

export async function loadImportFile(file?: File) {
  if (!file || !canEdit()) return;
  if (!file.name.toLowerCase().endsWith('.xlsx')) {
    showToast('Arquivo Inválido', 'Selecione uma planilha .xlsx.', 'warning');
    return;
  }
  const wizard = importWizardState;
  const token = ++wizard.uploadToken;
  try {
    const { headers, rows } = await readWorkbook(await file.arrayBuffer());
    if (!headers.includes('CNPJ') || !rows.length) throw new Error('Inclua a coluna CNPJ e ao menos uma linha de dados.');
    if (wizard !== importWizardState || wizard.uploadToken !== token || wizard.step !== 2 || !canEdit()) return;
    Object.assign(wizard, { source: file, fileUploaded: true, fileName: file.name, rows });
    renderImportWizard();
    showToast('Arquivo Carregado', `${file.name} pronto para validação.`, 'info');
  } catch (error) {
    if (wizard !== importWizardState || wizard.uploadToken !== token || wizard.step !== 2 || !canEdit()) return;
    showToast('Arquivo Inválido', error instanceof Error && error.message.startsWith('Inclua') ? error.message : 'Não foi possível ler a planilha XLSX.', 'error');
  }
}

export function simulateFileUpload() {
  if (!canEdit()) return;
  importWizardState.uploadToken++;
  const inclusion = importWizardState.operationType === inclusionLabel;
  const examples = inclusion
    ? sampleInclusions.map((p, index) => pdvValues({ ...p, id: index, criadoEm: '', ultimaAlteracao: '', usuarioUltimaAlteracao: '' }))
    : state.pdvs.slice(0, 3).map((p, index) => {
        const network = state.companiesNetworks.find(r => r.id === p.redeId);
        const canal = network?.canais.find(c => c !== p.canal) ?? p.canal;
        const operadoras = index === 1 ? ['Claro', 'TIM'] : p.operadoras;
        return pdvValues({ ...p, status: p.status === 'Ativo' ? 'Inativo' : 'Ativo', nome: p.nome + ' (atualizado)', canal, operadoras,
          claro: { ...p.claro, agencia: 'AG-019 Faria Lima', regionalClaro: 'SP Capital' },
          tim: { ...p.tim, regionalTIM: p.tim.regionalTIM === 'SP' ? 'RJ' : 'SP' } });
      });
  examples.push(['00.000.000/0000-00', '', 'Loja Teste Inválida']);
  Object.assign(importWizardState, {
    fileUploaded: true, source: null,
    fileName: inclusion ? 'lote_novos_pdvs_dez2026.xlsx' : 'lote_atualizacao_pdvs_dez2026.xlsx',
    rows: examples.map((values, i) => ({ line: i + 2, values: Object.fromEntries(pdvColumns.map((column, j) => [column, values[j] ?? ''])) }))
  });
  renderImportWizard();
  showToast('Arquivo Carregado', `${importWizardState.fileName} pronto para validação.`, 'info');
}

export async function exportValidationErrors() {
  try {
    await downloadTable('erros_validacao_pdvs.xlsx', 'XLSX', {
      headers: ['Linha', 'CNPJ', 'Campo', 'Diagnóstico'],
      rows: importWizardState.validation.filter(row => row.status !== 'Sucesso').map(row => [row.line, row.cnpj, row.field, row.message])
    });
    showToast('Relatório de Erros Exportado', 'Arquivo erros_validacao_pdvs.xlsx baixado.', 'warning');
  } catch {
    showToast('Falha no Download', 'Não foi possível gerar o relatório.', 'error');
  }
}

export function prevImportStep() {
  if (importWizardState.step > 1) {
    importWizardState.step--;
    renderImportWizard();
  }
}

export function nextImportStep() {
  if (!canEdit()) return;
  const wizard = importWizardState;
  const inclusion = wizard.operationType === inclusionLabel;
  if (wizard.step < 4) {
    if (wizard.step === 1 && !inclusion && !wizard.updateScopes.length) {
      showToast('Validação', 'Selecione ao menos um tipo de atualização.', 'warning');
      return;
    }
    if (wizard.step === 2) {
      if (!wizard.fileUploaded) {
        showToast('Arquivo Obrigatório', 'Selecione ou simule o carregamento da planilha.', 'warning');
        return;
      }
      wizard.validation = validateBatch(wizard.rows, inclusion, wizard.updateScopes);
    }
    wizard.step++;
    renderImportWizard();
    return;
  }

  const ts = getCurrentTimestamp();
  const valid = wizard.validation.flatMap(row => row.pdv ? [row.pdv] : []);
  const errors = wizard.validation.filter(row => row.status === 'Erro');
  const existing = new Map(state.pdvs.map(pdv => [pdv.id, pdv]));
  if (inclusion) {
    state.pdvs.unshift(...valid);
    for (const p of valid) registerAudit('PDV', p.id, p.nome, 'Importação em Massa', '—', 'PDV criado via lote XLSX', 'Importação');
  } else {
    for (const p of valid) {
      const previous = existing.get(p.id);
      if (!previous) continue;
      auditPdvChanges(previous, p, 'Importação');
      Object.assign(previous, p);
    }
  }
  const batchId = `IMP-${Date.now()}`;
  state.importHistory.unshift({
    id: batchId, data: ts.data, hora: ts.hora, usuario: getCurrentUserEmail(),
    arquivo: wizard.fileName, arquivoReal: Boolean(wizard.source), tipoOperacao: wizard.operationType,
    totalProcessado: wizard.validation.length, totalCriado: inclusion ? valid.length : 0,
    totalAtualizado: inclusion ? 0 : valid.length, totalRejeitado: errors.length,
    status: !valid.length ? 'Falhou' : errors.length ? 'Concluído com Erros' : 'Concluído',
    detalhesErros: errors.map(row => ({ linha: row.line, cnpj: row.cnpj, campo: row.field, motivo: row.message }))
  });
  const source = wizard.source ?? workbookBlob({
    headers: [...pdvColumns], rows: wizard.rows.map(row => pdvColumns.map(column => row.values[column] ?? ''))
  });
  rememberUpload(batchId, source);
  closeImportWizard();
  renderMain();
  showToast('Importação Processada', `Lote ${batchId} concluído (${valid.length} válidos, ${errors.length} rejeitados). Verifique o Histórico de Importações.`, valid.length ? 'success' : 'warning');
}
