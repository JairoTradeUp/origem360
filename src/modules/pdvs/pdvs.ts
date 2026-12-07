// Templates preservados da referência.
import { auditPdvChanges, sameCnpj } from "./batch";
import type { Pdv } from "./columns";
import { state } from "../../mocks/store";
import { renderRegion, escapeHtml, paintIcons } from "../../components/common/region";
import { renderMain } from "../../components/layout/navigation";
import { canEdit, getCurrentTimestamp, getCurrentUserEmail, formatCNPJ, formatCEP, showToast, registerAudit, lookupCepData, renderCanalBadge, renderOperadoraBadge, renderStatusBadge, renderSpecialUiState } from "../../components/common/feedback";

export function getFilteredPdvs() {
  return state.pdvs.filter(p => {
    const f = state.pdvFilters;
    if (f.nome && !p.nome.toLowerCase().includes(f.nome.toLowerCase())) return false;
    if (f.cnpj && !p.cnpj.includes(f.cnpj)) return false;
    if (f.rede && p.redeNome !== f.rede) return false;
    if (f.operadora && !p.operadoras.includes(f.operadora)) return false;
    if (f.canal && p.canal !== f.canal) return false;
    if (f.regional) {
      const regText = `${p.claro.regionalClaro} ${p.tim.regionalTIM}`.toLowerCase();
      if (!regText.includes(f.regional.toLowerCase())) return false;
    }
    if (f.status && p.status !== f.status) return false;
    return true;
  });
}

export function renderPdvsView() {
  const filtered = getFilteredPdvs();
  const totalPages = Math.max(1, Math.ceil(filtered.length / state.pdvPageSize));
  if (state.pdvPage > totalPages) state.pdvPage = totalPages;
  const start = (state.pdvPage - 1) * state.pdvPageSize;
  const paginated = filtered.slice(start, start + state.pdvPageSize);

  const specialStateHtml = renderSpecialUiState('PDVs (Lojas)');
  const uniqueRedes = [...new Set(state.companiesNetworks.map(c => c.rede.nome))];

  return `
    <div class="space-y-5 fade-in">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="dashboard-page-title">Gestão de PDVs (Pontos de Venda)</h1>
          <p class="text-sm text-slate-500 mt-0.5">Cadastro individual, configurações por operadora (Claro/TIM) e operações em massa.</p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Botão Importar -->
          ${canEdit() ? `
            <button onclick="openImportWizard()" class="dashboard-action dashboard-action-secondary">
              <span>Importar / Atualizar em Massa</span>
            </button>
          ` : ''}

          <!-- Botão Novo PDV -->
          ${canEdit() ? `
            <button onclick="openPdvModal(null, true)" class="dashboard-action dashboard-action-primary">
              <i data-lucide="plus" class="w-4 h-4" aria-hidden="true"></i>
              <span>Novo PDV</span>
            </button>
          ` : `
            <button disabled class="dashboard-action dashboard-action-primary">
              <i data-lucide="plus" class="w-4 h-4" aria-hidden="true"></i>
              <span>Novo PDV</span>
            </button>
          `}
          <!-- Dropdown Exportar -->
          <details class="dashboard-export">
            <summary class="dashboard-action dashboard-action-primary">
              <i data-lucide="download" class="w-4 h-4" aria-hidden="true"></i>
              <span>Exportar</span>
            </summary>
            <div class="absolute right-0 top-full mt-1 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-20">
              <div class="px-3 py-1 text-[10px] font-semibold uppercase text-slate-400">Inclui Cadastrais, Claro, TIM e Controle (${escapeHtml(filtered.length)})</div>
              <button onclick="this.closest('details').open=false; triggerExport('PDVs', 'XLSX', ${escapeHtml(filtered.length)})" class="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 flex items-center gap-2">
                <i data-lucide="file-spreadsheet" class="w-4 h-4 text-emerald-600"></i>
                <span>Exportar Completo (.XLSX)</span>
              </button>
              <button onclick="this.closest('details').open=false; triggerExport('PDVs', 'CSV', ${escapeHtml(filtered.length)})" class="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 flex items-center gap-2">
                <i data-lucide="file-text" class="w-4 h-4 text-slate-500"></i>
                <span>Exportar Completo (.CSV)</span>
              </button>
            </div>
          </details>
        </div>
      </div>

      <!-- Filtros PDVs -->
      <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-8 gap-3">
          <div class="lg:col-span-2">
            <label class="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Nome do PDV</label>
            <input type="text" value="${escapeHtml(state.pdvFilters.nome)}" oninput="updatePdvFilter('nome', this.value)" placeholder="Buscar loja..." class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-500 uppercase mb-1">CNPJ</label>
            <input type="text" value="${escapeHtml(state.pdvFilters.cnpj)}" oninput="updatePdvFilter('cnpj', this.value)" placeholder="00.000.000..." class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Rede</label>
            <select onchange="updatePdvFilter('rede', this.value)" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500">
              <option value="">Todas</option>
              ${uniqueRedes.map(r => `<option value="${escapeHtml(r)}" ${escapeHtml(state.pdvFilters.rede === r ? 'selected' : '')}>${escapeHtml(r)}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Operadora</label>
            <select onchange="updatePdvFilter('operadora', this.value)" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500">
              <option value="">Todas</option>
              <option value="Claro" ${escapeHtml(state.pdvFilters.operadora === 'Claro' ? 'selected' : '')}>Claro</option>
              <option value="TIM" ${escapeHtml(state.pdvFilters.operadora === 'TIM' ? 'selected' : '')}>TIM</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Canal</label>
            <select onchange="updatePdvFilter('canal', this.value)" class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500">
              <option value="">Todos</option>
              <option value="Varejo" ${escapeHtml(state.pdvFilters.canal === 'Varejo' ? 'selected' : '')}>Varejo</option>
              <option value="Brand Shop" ${escapeHtml(state.pdvFilters.canal === 'Brand Shop' ? 'selected' : '')}>Brand Shop</option>
              <option value="Agent Sales" ${escapeHtml(state.pdvFilters.canal === 'Agent Sales' ? 'selected' : '')}>Agent Sales</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Regional / UF</label>
            <input type="text" value="${escapeHtml(state.pdvFilters.regional)}" oninput="updatePdvFilter('regional', this.value)" placeholder="Ex: SP, Sul..." class="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500" />
          </div>
          <div class="flex items-end gap-1.5">
            <div class="flex-1">
              <label class="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Status</label>
              <select onchange="updatePdvFilter('status', this.value)" class="w-full px-2.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-brand-500">
                <option value="">Todos</option>
                <option value="Ativo" ${escapeHtml(state.pdvFilters.status === 'Ativo' ? 'selected' : '')}>Ativo</option>
                <option value="Inativo" ${escapeHtml(state.pdvFilters.status === 'Inativo' ? 'selected' : '')}>Inativo</option>
              </select>
            </div>
            <button onclick="clearPdvFilters()" class="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100" title="Limpar Filtros">
              <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Tabela PDVs -->
      ${specialStateHtml ? specialStateHtml : `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="dashboard-table w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th class="py-3.5 px-4">Nome do PDV</th>
                  <th class="py-3.5 px-4">CNPJ</th>
                  <th class="py-3.5 px-4">Rede</th>
                  <th class="py-3.5 px-4">Canal</th>
                  <th class="py-3.5 px-4">Operadora</th>
                  <th class="py-3.5 px-4">Regional</th>
                  <th class="py-3.5 px-4">Status</th>
                  <th class="py-3.5 px-4">Última Alteração</th>
                  <th class="py-3.5 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${paginated.length === 0 ? `
                  <tr>
                    <td colspan="9" class="py-10 text-center text-slate-500">Nenhum PDV encontrado com os filtros selecionados.</td>
                  </tr>
                ` : paginated.map(p => {
                  const regionals = [];
                  if (p.operadoras.includes('Claro') && p.claro.regionalClaro) regionals.push(`Claro: ${p.claro.regionalClaro}`);
                  if (p.operadoras.includes('TIM') && p.tim.regionalTIM) regionals.push(`TIM: ${p.tim.regionalTIM}`);
                  return `
                    <tr class="hover:bg-slate-50/80 transition">
                      <td class="py-3.5 px-4">
                        <div class="font-semibold text-slate-900">${escapeHtml(p.nome)}</div>
                      </td>
                      <td class="py-3.5 px-4 font-mono text-[11px] text-slate-600 whitespace-nowrap">${escapeHtml(p.cnpj)}</td>
                      <td class="py-3.5 px-4 font-medium text-brand-700">${escapeHtml(p.redeNome)}</td>
                      <td class="py-3.5 px-4 whitespace-nowrap">${renderCanalBadge(p.canal)}</td>
                      <td class="py-3.5 px-4">
                        <div class="flex gap-1">
                          ${p.operadoras.map(op => renderOperadoraBadge(op)).join('')}
                        </div>
                      </td>
                      <td class="py-3.5 px-4 text-[11px] text-slate-600">
                        ${regionals.length ? escapeHtml(regionals.join(' · ')) : '—'}
                      </td>
                      <td class="py-3.5 px-4 whitespace-nowrap">${renderStatusBadge(p.status)}</td>
                      <td class="py-3.5 px-4 whitespace-nowrap">
                        <div class="text-slate-700 font-medium">${escapeHtml(p.ultimaAlteracao)}</div>
                        <div class="text-[10px] text-slate-400 truncate max-w-[130px]">${escapeHtml(p.usuarioUltimaAlteracao)}</div>
                      </td>
                      <td class="py-3.5 px-4 text-right whitespace-nowrap">
                        <div class="inline-flex items-center gap-1">
                          <button onclick="openPdvModal(${escapeHtml(p.id)}, false, 'formulario')" class="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-brand-50 transition" title="Visualizar">
                            <i data-lucide="eye" class="w-4 h-4"></i>
                          </button>
                          ${canEdit() ? `
                            <button onclick="openPdvModal(${escapeHtml(p.id)}, true, 'formulario')" class="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition" title="Editar">
                              <i data-lucide="pencil" class="w-4 h-4"></i>
                            </button>
                          ` : ''}
                          <button onclick="openPdvModal(${escapeHtml(p.id)}, false, 'historico')" class="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition" title="Histórico">
                            <i data-lucide="history" class="w-4 h-4"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>

          <!-- Paginação -->
          <div class="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <div>Exibindo <strong>${escapeHtml(paginated.length)}</strong> de <strong>${escapeHtml(filtered.length)}</strong> PDVs</div>
            <div class="flex items-center gap-1.5">
              <button onclick="changePdvPage(-1)" ${escapeHtml(state.pdvPage <= 1 ? 'disabled' : '')} class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100 font-medium">Anterior</button>
              <span class="px-2 font-semibold text-slate-700">Página ${escapeHtml(state.pdvPage)} de ${escapeHtml(totalPages)}</span>
              <button onclick="changePdvPage(1)" ${escapeHtml(state.pdvPage >= totalPages ? 'disabled' : '')} class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100 font-medium">Próxima</button>
            </div>
          </div>
        </div>
      `}
    </div>
  `;
}

export function updatePdvFilter(key: keyof typeof state.pdvFilters, val: string) {
  state.pdvFilters[key] = val;
  state.pdvPage = 1;
  renderMain();
}

export function clearPdvFilters() {
  state.pdvFilters = { nome: '', cnpj: '', rede: '', operadora: '', canal: '', regional: '', status: '' };
  state.pdvPage = 1;
  renderMain();
}

export function changePdvPage(delta: number) {
  state.pdvPage += delta;
  renderMain();
}

// -----------------------------------------------------------------------
// 8. MODAL CADASTRO / EDIÇÃO MANUAL DE PDV + HISTÓRICO
// -----------------------------------------------------------------------
type PdvForm = Omit<Pdv, 'id' | 'redeNome' | 'claro' | 'tim' | 'criadoEm' | 'ultimaAlteracao' | 'usuarioUltimaAlteracao'> & Pdv['claro'] & Pdv['tim'];
const defaultPdvForm = (): PdvForm => ({
  redeId: state.companiesNetworks[0]?.id ?? 101,
  nome: '', razaoSocial: '', cnpj: '', cep: '', endereco: '', numero: '', cidade: '', uf: '',
  status: 'Ativo', canal: 'Varejo', operadoras: ['Claro'], codigoClaro: '', regionalClaro: 'SP Capital',
  agencia: '', lojaHabitada: 'Sim', custCode: '', regionalTIM: 'SP'
});
export let pdvModalState: { id: number | null; editMode: boolean; tab: string; form: PdvForm } = {
  id: null, editMode: true, tab: 'formulario', form: defaultPdvForm()
};

export function openPdvModal(id: number | null = null, editMode = true, tab = 'formulario') {
  if (id === null) {
    if (!canEdit()) return;
    pdvModalState = {
      id: null,
      editMode: true,
      tab: 'formulario',
      form: defaultPdvForm()
    };
  } else {
    const existing = state.pdvs.find(p => p.id === id);
    if (!existing) return;
    pdvModalState = {
      id,
      editMode: editMode && canEdit(),
      tab,
      form: {
        redeId: existing.redeId,
        nome: existing.nome,
        razaoSocial: existing.razaoSocial,
        cnpj: existing.cnpj,
        cep: existing.cep,
        endereco: existing.endereco,
        numero: existing.numero,
        cidade: existing.cidade,
        uf: existing.uf,
        status: existing.status,
        canal: existing.canal,
        operadoras: [...existing.operadoras],
        codigoClaro: existing.claro.codigoClaro,
        regionalClaro: existing.claro.regionalClaro || 'SP Capital',
        agencia: existing.claro.agencia,
        lojaHabitada: existing.claro.lojaHabitada || 'Não',
        custCode: existing.tim.custCode,
        regionalTIM: existing.tim.regionalTIM || 'SP'
      }
    };
  }

  const modal = document.getElementById('pdvModal')!;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  renderPdvModal();
}

export function closePdvModal() {
  const modal = document.getElementById('pdvModal')!;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

export function switchPdvModalTab(tab: string) {
  pdvModalState.tab = tab;
  renderPdvModal();
}

export function renderPdvModal() {
  const isNew = pdvModalState.id === null;
  const f = pdvModalState.form;
  const disabled = !pdvModalState.editMode ? 'disabled' : '';
  const inputStyle = pdvModalState.editMode ? 'bg-white border-slate-300 focus:border-brand-500' : 'bg-slate-50 border-slate-200 text-slate-700';

  document.getElementById('pdvModalTitle')!.textContent = isNew
    ? 'Novo Cadastro Manual de PDV'
    : `${pdvModalState.editMode ? 'Editar' : 'Detalhes do'} PDV #${pdvModalState.id}`;

  const tabsEl = document.getElementById('pdvModalTabs')!;
  if (isNew) {
    tabsEl.classList.add('hidden');
  } else {
    tabsEl.classList.remove('hidden');
    const logs = state.auditLogs.filter(l => l.entidadeTipo === 'PDV' && l.entidadeId === pdvModalState.id);
    document.getElementById('pdvHistCount')!.textContent = String(logs.length);
    document.getElementById('pdvTabForm')!.className = pdvModalState.tab === 'formulario'
      ? 'py-3 text-sm font-semibold border-b-2 border-brand-600 text-brand-600'
      : 'py-3 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-800';
    document.getElementById('pdvTabHist')!.className = pdvModalState.tab === 'historico'
      ? 'py-3 text-sm font-semibold border-b-2 border-brand-600 text-brand-600 flex items-center gap-1.5'
      : 'py-3 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-800 flex items-center gap-1.5';
  }

  const body = document.getElementById('pdvModalBody')!;
  const footer = document.getElementById('pdvModalFooter')!;

  if (pdvModalState.tab === 'formulario') {
    const hasClaro = f.operadoras.includes('Claro');
    const hasTim = f.operadoras.includes('TIM');
    const ufs = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

    renderRegion(body, `
      <div class="space-y-6 text-xs">
        <!-- 1. Dados Gerais -->
        <div class="space-y-3">
          <h3 class="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
            <span class="w-5 h-5 rounded-md bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-bold">1</span>
            <span>Dados Gerais do PDV</span>
          </h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Rede Vinculada *</label>
              <select onchange="pdvModalState.form.redeId=Number(this.value)" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}">
                ${state.companiesNetworks.map(c => `<option value="${escapeHtml(c.id)}" ${escapeHtml(Number(f.redeId) === c.id ? 'selected' : '')}>${escapeHtml(c.rede.nome)} (${escapeHtml(c.companhia.nome)})</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Status *</label>
              <select onchange="pdvModalState.form.status=this.value" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}">
                <option value="Ativo" ${escapeHtml(f.status === 'Ativo' ? 'selected' : '')}>Ativo</option>
                <option value="Inativo" ${escapeHtml(f.status === 'Inativo' ? 'selected' : '')}>Inativo</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Nome Fantasia / Identificação PDV *</label>
              <input type="text" value="${escapeHtml(f.nome)}" oninput="pdvModalState.form.nome=this.value" ${escapeHtml(disabled)} placeholder="Ex: CB Shopping Eldorado - Lj 08" class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">CNPJ do PDV *</label>
              <input type="text" value="${escapeHtml(f.cnpj)}" oninput="this.value=formatCNPJ(this.value); pdvModalState.form.cnpj=this.value" ${escapeHtml(disabled)} placeholder="00.000.000/0001-00" class="w-full px-3 py-2 text-sm font-mono border rounded-xl ${escapeHtml(inputStyle)}" />
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold text-slate-700 mb-1">Razão Social</label>
              <input type="text" value="${escapeHtml(f.razaoSocial)}" oninput="pdvModalState.form.razaoSocial=this.value" ${escapeHtml(disabled)} placeholder="Razão social da filial..." class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">CEP (Auto-preenchimento) *</label>
              <div class="flex gap-1.5">
                <input type="text" value="${escapeHtml(f.cep)}" oninput="handlePdvCepInput(this.value)" ${escapeHtml(disabled)} placeholder="01310-100" class="w-full px-3 py-2 text-sm font-mono border rounded-xl ${escapeHtml(inputStyle)}" />
                ${pdvModalState.editMode ? `<button type="button" onclick="autoFillPdvCep()" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700"><i data-lucide="search" class="w-4 h-4"></i></button>` : ''}
              </div>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Número *</label>
              <input type="text" value="${escapeHtml(f.numero)}" oninput="pdvModalState.form.numero=this.value" ${escapeHtml(disabled)} placeholder="Ex: 500" class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}" />
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold text-slate-700 mb-1">Endereço (Logradouro / Cidade / UF)</label>
              <input type="text" value="${escapeHtml(f.endereco)}" oninput="pdvModalState.form.endereco=this.value" ${escapeHtml(disabled)} placeholder="Preenchido automaticamente via CEP" class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}" />
            </div>
          </div>
        </div>

        <!-- 2. Configuração Comercial -->
        <div class="space-y-3">
          <h3 class="text-sm font-bold text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
            <span class="w-5 h-5 rounded-md bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-bold">2</span>
            <span>Configuração Comercial & Operadoras Habilitadas</span>
          </h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Canal Comercial *</label>
              <select onchange="pdvModalState.form.canal=this.value" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}">
                <option value="Varejo" ${escapeHtml(f.canal === 'Varejo' ? 'selected' : '')}>Varejo</option>
                <option value="Brand Shop" ${escapeHtml(f.canal === 'Brand Shop' ? 'selected' : '')}>Brand Shop</option>
                <option value="Agent Sales" ${escapeHtml(f.canal === 'Agent Sales' ? 'selected' : '')}>Agent Sales</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Operadoras Habilitadas (Múltipla Seleção) *</label>
              <div class="flex gap-3 pt-1">
                <label class="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border ${escapeHtml(hasClaro ? 'border-rose-400 bg-rose-50/70' : 'border-slate-200')} cursor-pointer">
                  <input type="checkbox" ${escapeHtml(hasClaro ? 'checked' : '')} ${escapeHtml(disabled)} onchange="togglePdvOperadora('Claro')" class="rounded text-rose-600" />
                  <span class="font-bold text-rose-700">Claro</span>
                </label>
                <label class="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl border ${escapeHtml(hasTim ? 'border-sky-400 bg-sky-50/70' : 'border-slate-200')} cursor-pointer">
                  <input type="checkbox" ${escapeHtml(hasTim ? 'checked' : '')} ${escapeHtml(disabled)} onchange="togglePdvOperadora('TIM')" class="rounded text-sky-600" />
                  <span class="font-bold text-sky-700">TIM</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <!-- 3. Configuração Claro (Dinâmica) -->
        ${hasClaro ? `
          <div class="p-4 rounded-2xl bg-rose-50/40 border border-rose-200 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-rose-600"></span>
                Configuração Específica — Claro
              </span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Código Claro *</label>
                <input type="text" value="${escapeHtml(f.codigoClaro)}" oninput="pdvModalState.form.codigoClaro=this.value" ${escapeHtml(disabled)} placeholder="Ex: CLR-SP-9901" class="w-full px-3 py-2 text-xs font-mono border rounded-xl ${escapeHtml(inputStyle)}" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Regional Claro *</label>
                <select onchange="pdvModalState.form.regionalClaro=this.value" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-xs border rounded-xl ${escapeHtml(inputStyle)}">
                  <option value="SP Capital" ${escapeHtml(f.regionalClaro === 'SP Capital' ? 'selected' : '')}>SP Capital</option>
                  <option value="SP Interior" ${escapeHtml(f.regionalClaro === 'SP Interior' ? 'selected' : '')}>SP Interior</option>
                  <option value="RJ / ES" ${escapeHtml(f.regionalClaro === 'RJ / ES' ? 'selected' : '')}>RJ / ES</option>
                  <option value="MG" ${escapeHtml(f.regionalClaro === 'MG' ? 'selected' : '')}>MG</option>
                  <option value="Sul" ${escapeHtml(f.regionalClaro === 'Sul' ? 'selected' : '')}>Sul</option>
                  <option value="Nordeste" ${escapeHtml(f.regionalClaro === 'Nordeste' ? 'selected' : '')}>Nordeste</option>
                  <option value="Centro-Oeste / Norte" ${escapeHtml(f.regionalClaro === 'Centro-Oeste / Norte' ? 'selected' : '')}>Centro-Oeste / Norte</option>
                </select>
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Agência</label>
                <input type="text" value="${escapeHtml(f.agencia)}" oninput="pdvModalState.form.agencia=this.value" ${escapeHtml(disabled)} placeholder="Ex: AG-015 Centro" class="w-full px-3 py-2 text-xs border rounded-xl ${escapeHtml(inputStyle)}" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1" title="Indica se existe promotor alocado no PDV">Loja Habitada (Promotor)</label>
                <select onchange="pdvModalState.form.lojaHabitada=this.value" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-xs border rounded-xl ${escapeHtml(inputStyle)}">
                  <option value="Sim" ${escapeHtml(f.lojaHabitada === 'Sim' ? 'selected' : '')}>Sim (Promotor alocado)</option>
                  <option value="Não" ${escapeHtml(f.lojaHabitada === 'Não' ? 'selected' : '')}>Não</option>
                </select>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- 4. Configuração TIM (Dinâmica) -->
        ${hasTim ? `
          <div class="p-4 rounded-2xl bg-sky-50/40 border border-sky-200 space-y-3">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold uppercase tracking-wider text-sky-700 flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-sky-600"></span>
                Configuração Específica — TIM
              </span>
              <span class="text-[11px] text-sky-600">Nota: Regionais TIM representam estados (UF)</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">CustCode *</label>
                <input type="text" value="${escapeHtml(f.custCode)}" oninput="pdvModalState.form.custCode=this.value" ${escapeHtml(disabled)} placeholder="Ex: TIM-884120" class="w-full px-3 py-2 text-xs font-mono border rounded-xl ${escapeHtml(inputStyle)}" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Regional TIM (Estado / UF) *</label>
                <select onchange="pdvModalState.form.regionalTIM=this.value" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-xs border rounded-xl ${escapeHtml(inputStyle)}">
                  ${ufs.map(uf => `<option value="${escapeHtml(uf)}" ${escapeHtml(f.regionalTIM === uf ? 'selected' : '')}>${escapeHtml(uf)}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    `);

    if (pdvModalState.editMode) {
      renderRegion(footer, `
        <button onclick="closePdvModal()" class="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100">Cancelar</button>
        <button onclick="savePdvForm()" class="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm">
          ${escapeHtml(isNew ? 'Cadastrar PDV' : 'Salvar Alterações')}
        </button>
      `);
    } else {
      renderRegion(footer, `
        <button onclick="closePdvModal()" class="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100">Fechar</button>
        ${canEdit() ? `<button onclick="pdvModalState.editMode=true; renderPdvModal()" class="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold">Editar PDV</button>` : ''}
      `);
    }
  } else {
    // Histórico do PDV
    const logs = state.auditLogs.filter(l => l.entidadeTipo === 'PDV' && l.entidadeId === pdvModalState.id);
    renderRegion(body, `
      <div class="space-y-3 text-xs">
        ${logs.length === 0 ? `
          <div class="p-8 text-center text-slate-400 border border-dashed border-slate-200 rounded-2xl">
            Nenhuma alteração registrada para este PDV.
          </div>
        ` : `
          <div class="overflow-x-auto border border-slate-200 rounded-xl">
            <table class="w-full text-left">
              <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase">
                <tr>
                  <th class="py-2.5 px-3">Data/Hora</th>
                  <th class="py-2.5 px-3">Campo Alterado</th>
                  <th class="py-2.5 px-3">Valor Anterior → Novo</th>
                  <th class="py-2.5 px-3">Usuário</th>
                  <th class="py-2.5 px-3">Origem</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${logs.map(log => `
                  <tr>
                    <td class="py-2.5 px-3 whitespace-nowrap text-slate-600">${escapeHtml(log.data)} ${escapeHtml(log.hora)}</td>
                    <td class="py-2.5 px-3 font-semibold text-slate-800">${escapeHtml(log.campo)}</td>
                    <td class="py-2.5 px-3">
                      <span class="line-through text-rose-500">${escapeHtml(log.valorAnterior)}</span>
                      <span class="mx-1 text-slate-400">→</span>
                      <span class="font-semibold text-emerald-700">${escapeHtml(log.valorNovo)}</span>
                    </td>
                    <td class="py-2.5 px-3 text-slate-500">${escapeHtml(log.usuario)}</td>
                    <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded bg-slate-100 font-medium">${escapeHtml(log.origem)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `);
    renderRegion(footer, `<button onclick="closePdvModal()" class="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100">Fechar</button>`);
  }
  paintIcons();
}

export function handlePdvCepInput(val: string) {
  const formatted = formatCEP(val);
  pdvModalState.form.cep = formatted;
  if (formatted.length === 9) autoFillPdvCep();
}

export function autoFillPdvCep() {
  const f = pdvModalState.form;
  if (!f.cep) f.cep = '01310-100';
  const info = lookupCepData(f.cep);
  f.endereco = info.endereco;
  f.cidade = info.cidade;
  f.uf = info.uf;
  renderPdvModal();
  showToast('CEP Localizado', `${info.endereco} — ${info.cidade}/${info.uf}`, 'info');
}

export function togglePdvOperadora(op: string) {
  const list = pdvModalState.form.operadoras;
  const idx = list.indexOf(op);
  if (idx >= 0) {
    if (list.length === 1) {
      showToast('Operadora Obrigatória', 'O PDV deve possuir ao menos uma operadora habilitada.', 'warning');
      return;
    }
    list.splice(idx, 1);
  } else {
    list.push(op);
  }
  renderPdvModal();
}

export function savePdvForm() {
  if (!canEdit() || !pdvModalState.editMode) return;
  const f = pdvModalState.form;
  if (!f.nome.trim() || !f.cnpj.trim()) {
    showToast('Campos Obrigatórios', 'Preencha o Nome e o CNPJ do PDV.', 'warning');
    return;
  }
  if (f.cnpj.replace(/\D/g, '').length !== 14 || state.pdvs.some(p => p.id !== pdvModalState.id && sameCnpj(p.cnpj, f.cnpj))) {
    showToast('Validação', 'Informe um CNPJ com 14 dígitos que ainda não esteja cadastrado.', 'warning');
    return;
  }
  const net = state.companiesNetworks.find(c => c.id === Number(f.redeId)) || state.companiesNetworks[0];
  const ts = getCurrentTimestamp();

  if (pdvModalState.id === null) {
    const newId = Math.max(...state.pdvs.map(p => p.id)) + 1;
    const newPdv = {
      id: newId,
      nome: f.nome,
      razaoSocial: f.razaoSocial || f.nome,
      cnpj: f.cnpj,
      redeId: net.id,
      redeNome: net.rede.nome,
      cep: f.cep || '01310-100',
      endereco: f.endereco || 'Av. Paulista',
      numero: f.numero || '100',
      cidade: f.cidade || 'São Paulo',
      uf: f.uf || 'SP',
      status: f.status,
      canal: f.canal,
      operadoras: [...f.operadoras],
      claro: {
        codigoClaro: f.operadoras.includes('Claro') ? (f.codigoClaro || `CLR-SP-${newId}`) : '',
        regionalClaro: f.operadoras.includes('Claro') ? f.regionalClaro : '',
        agencia: f.operadoras.includes('Claro') ? f.agencia : '',
        lojaHabitada: f.operadoras.includes('Claro') ? f.lojaHabitada : 'Não'
      },
      tim: {
        custCode: f.operadoras.includes('TIM') ? (f.custCode || `TIM-${newId}`) : '',
        regionalTIM: f.operadoras.includes('TIM') ? f.regionalTIM : ''
      },
      criadoEm: ts.full,
      ultimaAlteracao: ts.full,
      usuarioUltimaAlteracao: getCurrentUserEmail()
    };
    state.pdvs.unshift(newPdv);
    registerAudit('PDV', newId, newPdv.nome, 'Criação Manual de PDV', '—', `Rede: ${newPdv.redeNome} | Operadoras: ${newPdv.operadoras.join(', ')}`, 'Tela');
    showToast('PDV Cadastrado', `"${newPdv.nome}" foi adicionado com sucesso.`, 'success');
  } else {
    const existing = state.pdvs.find(p => p.id === pdvModalState.id);
    if (existing) {
      const before = structuredClone(existing);
      existing.redeId = net.id;
      existing.redeNome = net.rede.nome;
      existing.nome = f.nome;
      existing.razaoSocial = f.razaoSocial;
      existing.cnpj = f.cnpj;
      existing.cep = f.cep;
      existing.endereco = f.endereco;
      existing.numero = f.numero;
      existing.cidade = f.cidade;
      existing.uf = f.uf;
      existing.status = f.status;
      existing.canal = f.canal;
      existing.operadoras = [...f.operadoras];
      existing.claro = f.operadoras.includes('Claro') ? {
        codigoClaro: f.codigoClaro,
        regionalClaro: f.regionalClaro,
        agencia: f.agencia,
        lojaHabitada: f.lojaHabitada
      } : { codigoClaro: '', regionalClaro: '', agencia: '', lojaHabitada: 'Não' };
      existing.tim = f.operadoras.includes('TIM') ? {
        custCode: f.custCode,
        regionalTIM: f.regionalTIM
      } : { custCode: '', regionalTIM: '' };
      auditPdvChanges(before, existing, 'Tela');
      existing.ultimaAlteracao = ts.full;
      existing.usuarioUltimaAlteracao = getCurrentUserEmail();
      showToast('PDV Atualizado', `Alterações em "${existing.nome}" salvas e auditadas.`, 'success');
    }
  }

  closePdvModal();
  renderMain();
}
