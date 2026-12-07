// Templates preservados da referência.
import { renderListFilter, selectedCompanyFilterOptions, type ListFilterKey } from "./list-filters";
import { state } from "../../mocks/store";
import { renderRegion, escapeHtml, paintIcons } from "../../components/common/region";
import { renderMain } from "../../components/layout/navigation";
import { canEdit, getCurrentTimestamp, getCurrentUserEmail, formatCNPJ, formatCEP, showToast, registerAudit, lookupCepData, renderCanalBadge, renderStatusBadge, renderSpecialUiState } from "../../components/common/feedback";

export function getFilteredCompanies() {
  return state.companiesNetworks.filter(item => {
    const f = state.companyFilters;
    if (f.companhia.length && !f.companhia.includes(item.companhia.nome)) return false;
    if (f.rede.length && !f.rede.includes(item.rede.nome)) return false;
    if (f.cnpj && !item.rede.cnpj.includes(f.cnpj) && !item.companhia.cnpj.includes(f.cnpj)) return false;
    if (f.canal.length && !item.canais.some(canal => f.canal.includes(canal))) return false;
    if (f.status && item.status !== f.status) return false;
    return true;
  });
}

export function renderCompaniesView() {
  const filtered = getFilteredCompanies();
  const totalPages = Math.max(1, Math.ceil(filtered.length / state.companyPageSize));
  if (state.companyPage > totalPages) state.companyPage = totalPages;
  const start = (state.companyPage - 1) * state.companyPageSize;
  const paginated = filtered.slice(start, start + state.companyPageSize);

  const specialStateHtml = renderSpecialUiState('Companhias e Redes');

  return `
    <div class="space-y-5 fade-in">
      <!-- Cabeçalho da Página -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="dashboard-page-title">Gestão de Companhias e Redes</h1>
          <p class="text-sm text-slate-500 mt-0.5">Administração unificada de grupos econômicos, redes comerciais e canais habilitados.</p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Botão Novo Cadastro -->
          ${canEdit() ? `
            <button onclick="openCompanyWizard()" class="dashboard-action dashboard-action-primary">
              <i data-lucide="plus" class="w-4 h-4" aria-hidden="true"></i>
              <span>Novo Cadastro</span>
            </button>
          ` : `
            <button disabled class="dashboard-action dashboard-action-primary" title="Disponível apenas para perfis AMS e Sustentação">
              <i data-lucide="plus" class="w-4 h-4" aria-hidden="true"></i>
              <span>Novo Cadastro</span>
            </button>
          `}
        </div>
      </div>

      <!-- Painel de Filtros -->
      <section class="company-filters" aria-label="Filtros de Companhias e Redes">
        <div class="company-filter-list">
          ${renderListFilter('companhia', state.companiesNetworks.map(item => item.companhia.nome), state.companyFilters.companhia)}
          ${renderListFilter('rede', state.companiesNetworks.map(item => item.rede.nome), state.companyFilters.rede)}
          <details id="filter-panel-cnpj" class="company-filter" name="company-filter-menu">
            <summary class="${state.companyFilters.cnpj ? 'is-filtered' : ''}">CNPJ</summary>
            <div class="company-filter-popover">
              <label for="company-filter-cnpj">CNPJ</label>
            <input id="company-filter-cnpj" type="text" value="${escapeHtml(state.companyFilters.cnpj)}" oninput="updateCompanyFilter('cnpj', this.value)" placeholder="00.000.000/0000-00" class="company-filter-field" />
            </div>
          </details>
          ${renderListFilter('canal', state.companiesNetworks.flatMap(item => item.canais), state.companyFilters.canal)}
          <details id="filter-panel-status" class="company-filter" name="company-filter-menu">
            <summary class="${state.companyFilters.status ? 'is-filtered' : ''}">Status</summary>
            <div class="company-filter-popover">
              <label for="company-filter-status">Status</label>
            <select id="company-filter-status" onchange="updateCompanyFilter('status', this.value)" class="company-filter-field">
              <option value="">Todos</option>
              <option value="Ativo" ${escapeHtml(state.companyFilters.status === 'Ativo' ? 'selected' : '')}>Ativo</option>
              <option value="Inativo" ${escapeHtml(state.companyFilters.status === 'Inativo' ? 'selected' : '')}>Inativo</option>
            </select>
            </div>
          </details>
          ${Object.values(state.companyFilters).some(value => value.length > 0) ? `<div class="flex items-end">
            <button onclick="clearCompanyFilters()" type="button" class="company-filter-clear">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
              <span>Limpar Filtros</span>
            </button></div>` : ''}
          <!-- Dropdown Exportar -->
          <details class="dashboard-export ml-auto">
            <summary class="dashboard-action dashboard-action-ghost">
              <i data-lucide="download" class="w-4 h-4" aria-hidden="true"></i>
              <span>Exportar</span>
            </summary>
            <div class="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-20">
              <button onclick="this.closest('details').open=false; triggerExport('Companhias e Redes', 'XLSX', ${escapeHtml(filtered.length)})" class="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 flex items-center gap-2">
                <i data-lucide="file-spreadsheet" class="w-4 h-4 text-emerald-600"></i>
                <span>Exportar Planilha (.XLSX)</span>
              </button>
              <button onclick="this.closest('details').open=false; triggerExport('Companhias e Redes', 'CSV', ${escapeHtml(filtered.length)})" class="w-full text-left px-3 py-2 text-xs font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 flex items-center gap-2">
                <i data-lucide="file-text" class="w-4 h-4 text-slate-500"></i>
                <span>Exportar Texto (.CSV)</span>
              </button>
            </div>
          </details>
        </div>
      </section>

      <!-- Tabela ou Estado Especial -->
      ${specialStateHtml ? specialStateHtml : `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="dashboard-table w-full text-left border-collapse">
              <thead>
                <tr class="bg-slate-50/90 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th class="py-3.5 px-4">Companhia</th>
                  <th class="py-3.5 px-4">Rede</th>
                  <th class="py-3.5 px-4">CNPJ</th>
                  <th class="py-3.5 px-4">Nome Corporativo</th>
                  <th class="py-3.5 px-4">Canal</th>
                  <th class="py-3.5 px-4">Status</th>
                  <th class="py-3.5 px-4">Criado em</th>
                  <th class="py-3.5 px-4">Última alteração</th>
                  <th class="py-3.5 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-xs">
                ${paginated.length === 0 ? `
                  <tr>
                    <td colspan="9" class="py-10 text-center text-slate-500">
                      Nenhuma companhia ou rede encontrada para os filtros aplicados.
                    </td>
                  </tr>
                ` : paginated.map(item => `
                  <tr class="hover:bg-slate-50/80 transition">
                    <td class="py-3.5 px-4">
                      <div class="font-semibold text-slate-900">${escapeHtml(item.companhia.nome)}</div>
                    </td>
                    <td class="py-3.5 px-4">
                      <div class="font-semibold text-brand-700">${escapeHtml(item.rede.nome)}</div>
                    </td>
                    <td class="py-3.5 px-4 font-mono text-[11px] text-slate-600 whitespace-nowrap">${escapeHtml(item.rede.cnpj)}</td>
                    <td class="py-3.5 px-4 font-medium text-slate-700">${escapeHtml(item.rede.nomeCorporativo)}</td>
                    <td class="py-3.5 px-4">
                      <div class="flex gap-1">
                        ${item.canais.map(c => renderCanalBadge(c)).join('')}
                      </div>
                    </td>
                    <td class="py-3.5 px-4 whitespace-nowrap">${renderStatusBadge(item.status)}</td>
                    <td class="py-3.5 px-4 text-slate-500 whitespace-nowrap">${escapeHtml(item.criadoEm)}</td>
                    <td class="py-3.5 px-4 whitespace-nowrap">
                      <div class="text-slate-700 font-medium">${escapeHtml(item.ultimaAlteracao)}</div>
                    </td>
                    <td class="py-3.5 px-4 text-right whitespace-nowrap">
                      <div class="inline-flex items-center gap-1">
                        <button onclick="openCompanyDrawer(${escapeHtml(item.id)}, 'dados', false)" class="p-1.5 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-brand-50 transition" title="Visualizar">
                          <i data-lucide="eye" class="w-4 h-4"></i>
                        </button>
                        ${canEdit() ? `
                          <button onclick="openCompanyDrawer(${escapeHtml(item.id)}, 'dados', true)" class="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition" title="Editar">
                            <i data-lucide="pencil" class="w-4 h-4"></i>
                          </button>
                        ` : ''}
                        <button onclick="openCompanyDrawer(${escapeHtml(item.id)}, 'historico', false)" class="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition" title="Histórico de Alterações">
                          <i data-lucide="history" class="w-4 h-4"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <!-- Paginação -->
          <div class="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <div>Exibindo <strong>${escapeHtml(paginated.length)}</strong> de <strong>${escapeHtml(filtered.length)}</strong> registros</div>
            <div class="flex items-center gap-1.5">
              <button onclick="changeCompanyPage(-1)" ${escapeHtml(state.companyPage <= 1 ? 'disabled' : '')} class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100 font-medium">Anterior</button>
              <span class="px-2 font-semibold text-slate-700">Página ${escapeHtml(state.companyPage)} de ${escapeHtml(totalPages)}</span>
              <button onclick="changeCompanyPage(1)" ${escapeHtml(state.companyPage >= totalPages ? 'disabled' : '')} class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-slate-100 font-medium">Próxima</button>
            </div>
          </div>
        </div>
      `}
    </div>
  `;
}

export function updateCompanyFilter(key: 'cnpj' | 'status', val: string) {
  state.companyFilters[key] = val;
  state.companyPage = 1;
  renderMain();
}

export function applyCompanyListFilter(key: ListFilterKey, form: HTMLFormElement) {
  state.companyFilters[key] = selectedCompanyFilterOptions(form);
  state.companyPage = 1;
  renderMain();
}

export function clearCompanyFilters() {
  state.companyFilters = { companhia: [], rede: [], cnpj: '', canal: [], status: '' };
  state.companyPage = 1;
  renderMain();
}

export function changeCompanyPage(delta: number) {
  state.companyPage += delta;
  renderMain();
}

// -----------------------------------------------------------------------
// 6. WIZARD UNIFICADO: NOVO CADASTRO COMPANHIA + REDE + CANAIS (4 ETAPAS)
// -----------------------------------------------------------------------
export let companyWizardState = {
  step: 1,
  data: {
    companhiaNome: '',
    companhiaRazao: '',
    companhiaCorp: '',
    companhiaCnpj: '',
    redeNome: '',
    redeRazao: '',
    redeCorp: '',
    redeCnpj: '',
    redeCep: '',
    redeEndereco: '',
    redeNumero: '',
    redeBairro: '',
    redeCidade: '',
    redeUf: '',
    canais: ['Varejo']
  }
};

export function openCompanyWizard() {
  if (!canEdit()) return;
  companyWizardState = {
    step: 1,
    data: {
      companhiaNome: '',
      companhiaRazao: '',
      companhiaCorp: '',
      companhiaCnpj: '',
      redeNome: '',
      redeRazao: '',
      redeCorp: '',
      redeCnpj: '',
      redeCep: '',
      redeEndereco: '',
      redeNumero: '',
      redeBairro: '',
      redeCidade: '',
      redeUf: '',
      canais: ['Varejo']
    }
  };
  const modal = document.getElementById('companyWizardModal')!;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  renderCompanyWizard();
}

export function closeCompanyWizard() {
  const modal = document.getElementById('companyWizardModal')!;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

export function renderCompanyWizard() {
  const steps = [
    { num: 1, title: 'Dados da Companhia' },
    { num: 2, title: 'Dados da Rede' },
    { num: 3, title: 'Canal' },
    { num: 4, title: 'Resumo' }
  ];

  renderRegion(document.getElementById('companyStepperHeader')!, steps.map(s => {
    const active = s.num === companyWizardState.step;
    const done = s.num < companyWizardState.step;
    return `
      <div class="flex items-center gap-2 p-2 rounded-xl border ${escapeHtml(active ? 'border-brand-500 bg-brand-50/60' : done ? 'border-emerald-200 bg-emerald-50/40' : 'border-slate-200 bg-slate-50/50')}">
        <div class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${escapeHtml(active ? 'bg-brand-600 text-white' : done ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600')}">
          ${escapeHtml(done ? '✓' : s.num)}
        </div>
        <span class="text-xs font-semibold truncate ${escapeHtml(active ? 'text-brand-800' : done ? 'text-emerald-800' : 'text-slate-500')}">${escapeHtml(s.title)}</span>
      </div>
    `;
  }).join(''));

  const d = companyWizardState.data;
  const body = document.getElementById('companyWizardBody')!;

  if (companyWizardState.step === 1) {
    renderRegion(body, `
      <div class="space-y-4">
        <div class="bg-blue-50/70 border border-blue-200 rounded-xl p-3 text-xs text-blue-800 flex items-start gap-2.5">
          <i data-lucide="info" class="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5"></i>
          <span>Este processo unificado criará internamente o registro de <strong>Company</strong>, a <strong>Network</strong> vinculada e a associação dos <strong>Canais</strong> selecionados.</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nome da Companhia *</label>
            <input type="text" value="${escapeHtml(d.companhiaNome)}" oninput="companyWizardState.data.companhiaNome=this.value" placeholder="Ex: Grupo Horizonte Telecom" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">CNPJ da Companhia *</label>
            <input type="text" value="${escapeHtml(d.companhiaCnpj)}" oninput="this.value=formatCNPJ(this.value); companyWizardState.data.companhiaCnpj=this.value" placeholder="00.000.000/0001-00" class="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-xl focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Razão Social *</label>
            <input type="text" value="${escapeHtml(d.companhiaRazao)}" oninput="companyWizardState.data.companhiaRazao=this.value" placeholder="Ex: Horizonte Participações S.A." class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nome Corporativo *</label>
            <input type="text" value="${escapeHtml(d.companhiaCorp)}" oninput="companyWizardState.data.companhiaCorp=this.value" placeholder="Ex: HORIZONTE CORP" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-brand-500" />
          </div>
        </div>
      </div>
    `);
  } else if (companyWizardState.step === 2) {
    renderRegion(body, `
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-slate-800">Dados Cadastrais da Rede</h3>
          <button type="button" onclick="copyCompanyToNetwork()" class="text-xs font-semibold text-brand-600 hover:text-brand-800 flex items-center gap-1">
            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            <span>Reaproveitar dados da Companhia</span>
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nome da Rede *</label>
            <input type="text" value="${escapeHtml(d.redeNome)}" oninput="companyWizardState.data.redeNome=this.value" placeholder="Ex: Lojas Horizonte Mobile" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">CNPJ da Rede *</label>
            <input type="text" value="${escapeHtml(d.redeCnpj)}" oninput="this.value=formatCNPJ(this.value); companyWizardState.data.redeCnpj=this.value" placeholder="00.000.000/0002-81" class="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-xl focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Razão Social da Rede *</label>
            <input type="text" value="${escapeHtml(d.redeRazao)}" oninput="companyWizardState.data.redeRazao=this.value" placeholder="Ex: Horizonte Comércio Varejista Ltda" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-brand-500" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nome Corporativo *</label>
            <input type="text" value="${escapeHtml(d.redeCorp)}" oninput="companyWizardState.data.redeCorp=this.value" placeholder="Ex: REDE HORIZONTE" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-brand-500" />
          </div>
        </div>

        <!-- Endereço com Busca Automática por CEP -->
        <div class="pt-3 border-t border-slate-200">
          <label class="block text-xs font-bold text-slate-700 mb-2">Endereço da Matriz da Rede</label>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-[11px] font-semibold text-slate-500 mb-1">CEP (Busca Automática) *</label>
              <div class="flex gap-1.5">
                <input type="text" value="${escapeHtml(d.redeCep)}" oninput="handleWizardCepInput(this.value)" placeholder="01310-100" class="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-xl focus:outline-none focus:border-brand-500" />
                <button type="button" onclick="autoFillWizardCep()" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold" title="Buscar CEP">
                  <i data-lucide="search" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
            <div class="sm:col-span-2">
              <label class="block text-[11px] font-semibold text-slate-500 mb-1">Logradouro</label>
              <input type="text" value="${escapeHtml(d.redeEndereco)}" oninput="companyWizardState.data.redeEndereco=this.value" placeholder="Preenchido automaticamente pelo CEP..." class="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-slate-500 mb-1">Número *</label>
              <input type="text" value="${escapeHtml(d.redeNumero)}" oninput="companyWizardState.data.redeNumero=this.value" placeholder="Ex: 1000" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-slate-500 mb-1">Cidade</label>
              <input type="text" value="${escapeHtml(d.redeCidade)}" oninput="companyWizardState.data.redeCidade=this.value" class="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl" />
            </div>
            <div>
              <label class="block text-[11px] font-semibold text-slate-500 mb-1">UF</label>
              <input type="text" value="${escapeHtml(d.redeUf)}" oninput="companyWizardState.data.redeUf=this.value" maxlength="2" class="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-xl uppercase" />
            </div>
          </div>
        </div>
      </div>
    `);
  } else if (companyWizardState.step === 3) {
    const channelOptions = [
      { id: 'Varejo', desc: 'Lojas de departamento, eletromóveis e redes varejistas multicanal.', icon: 'shopping-bag' },
      { id: 'Brand Shop', desc: 'Lojas exclusivas e quiosques próprios com identidade da operadora.', icon: 'award' },
      { id: 'Agent Sales', desc: 'Agentes autorizados, força de vendas externa e parceiros regionais.', icon: 'briefcase' }
    ];
    renderRegion(body, `
      <div class="space-y-4">
        <div>
          <h3 class="text-sm font-bold text-slate-800">Seleção de Canais Habilitados</h3>
          <p class="text-xs text-slate-500 mt-0.5">Selecione um ou mais canais comerciais em que esta rede poderá atuar.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          ${channelOptions.map(ch => {
            const selected = d.canais.includes(ch.id);
            return `
              <div onclick="toggleWizardChannel('${escapeHtml(ch.id)}')" class="cursor-pointer p-4 rounded-2xl border-2 transition ${escapeHtml(selected ? 'border-brand-600 bg-brand-50/50 shadow-sm' : 'border-slate-200 hover:border-slate-300 bg-white')}">
                <div class="flex items-center justify-between mb-3">
                  <div class="w-9 h-9 rounded-xl ${escapeHtml(selected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600')} flex items-center justify-center">
                    <i data-lucide="${escapeHtml(ch.icon)}" class="w-4 h-4"></i>
                  </div>
                  <div class="w-5 h-5 rounded-md border flex items-center justify-center ${escapeHtml(selected ? 'bg-brand-600 border-brand-600 text-white' : 'border-slate-300')}">
                    ${escapeHtml(selected ? '✓' : '')}
                  </div>
                </div>
                <h4 class="text-sm font-bold text-slate-900">${escapeHtml(ch.id)}</h4>
                <p class="text-xs text-slate-500 mt-1 leading-relaxed">${escapeHtml(ch.desc)}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `);
  } else if (companyWizardState.step === 4) {
    renderRegion(body, `
      <div class="space-y-4">
        <div class="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center gap-3">
          <i data-lucide="check-circle-2" class="w-5 h-5 text-emerald-600 flex-shrink-0"></i>
          <div class="text-xs text-emerald-900">
            <strong>Pronto para concluir!</strong> Confira abaixo o resumo consolidado da Companhia, Rede e Canais antes de efetivar o cadastro.
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div class="text-[11px] font-bold uppercase tracking-wider text-brand-600">01. Dados da Companhia</div>
            <p><span class="text-slate-500">Nome:</span> <strong class="text-slate-900">${escapeHtml(d.companhiaNome || '—')}</strong></p>
            <p><span class="text-slate-500">Razão Social:</span> <strong class="text-slate-900">${escapeHtml(d.companhiaRazao || '—')}</strong></p>
            <p><span class="text-slate-500">Nome Corporativo:</span> <strong class="text-slate-900">${escapeHtml(d.companhiaCorp || '—')}</strong></p>
            <p><span class="text-slate-500">CNPJ:</span> <strong class="font-mono text-slate-900">${escapeHtml(d.companhiaCnpj || '—')}</strong></p>
          </div>

          <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div class="text-[11px] font-bold uppercase tracking-wider text-brand-600">02. Dados da Rede</div>
            <p><span class="text-slate-500">Nome:</span> <strong class="text-slate-900">${escapeHtml(d.redeNome || '—')}</strong></p>
            <p><span class="text-slate-500">CNPJ:</span> <strong class="font-mono text-slate-900">${escapeHtml(d.redeCnpj || '—')}</strong></p>
            <p><span class="text-slate-500">Nome Corporativo:</span> <strong class="text-slate-900">${escapeHtml(d.redeCorp || '—')}</strong></p>
            <p><span class="text-slate-500">Endereço:</span> <strong class="text-slate-900">${escapeHtml(d.redeEndereco)}, ${escapeHtml(d.redeNumero || 'S/N')} - ${escapeHtml(d.redeCidade)}/${escapeHtml(d.redeUf)} (${escapeHtml(d.redeCep)})</strong></p>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div class="text-[11px] font-bold uppercase tracking-wider text-brand-600 mb-2">03. Canais Associados</div>
          <div class="flex flex-wrap gap-2">
            ${d.canais.map(c => renderCanalBadge(c)).join('')}
          </div>
        </div>
      </div>
    `);
  }

  document.getElementById('cwPrevBtn')!.style.visibility = companyWizardState.step === 1 ? 'hidden' : 'visible';
  const nextBtn = document.getElementById('cwNextBtn')!;
  if (companyWizardState.step === 4) {
    renderRegion(nextBtn, `<i data-lucide="check" class="w-4 h-4"></i><span>Confirmar Cadastro</span>`);
    nextBtn.className = 'px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition flex items-center gap-2';
  } else {
    renderRegion(nextBtn, `<span>Próxima Etapa</span><i data-lucide="arrow-right" class="w-4 h-4"></i>`);
    nextBtn.className = 'px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-sm transition flex items-center gap-2';
  }
  paintIcons();
}

export function copyCompanyToNetwork() {
  const d = companyWizardState.data;
  d.redeNome = d.companhiaNome;
  d.redeRazao = d.companhiaRazao;
  d.redeCorp = d.companhiaCorp;
  d.redeCnpj = d.companhiaCnpj;
  renderCompanyWizard();
  showToast('Dados Reaproveitados', 'Informações da Companhia preenchidas na Rede.', 'info');
}

export function handleWizardCepInput(val: string) {
  const formatted = formatCEP(val);
  companyWizardState.data.redeCep = formatted;
  if (formatted.length === 9) {
    autoFillWizardCep();
  }
}

export function autoFillWizardCep() {
  const d = companyWizardState.data;
  if (!d.redeCep) d.redeCep = '01310-100';
  const info = lookupCepData(d.redeCep);
  d.redeEndereco = info.endereco;
  d.redeBairro = info.bairro;
  d.redeCidade = info.cidade;
  d.redeUf = info.uf;
  renderCompanyWizard();
  showToast('Endereço Localizado', `${info.endereco} — ${info.cidade}/${info.uf}`, 'info');
}

export function toggleWizardChannel(ch: string) {
  const list = companyWizardState.data.canais;
  const idx = list.indexOf(ch);
  if (idx >= 0) {
    if (list.length === 1) {
      showToast('Atenção', 'Selecione pelo menos um canal para a rede.', 'warning');
      return;
    }
    list.splice(idx, 1);
  } else {
    list.push(ch);
  }
  renderCompanyWizard();
}

export function prevCompanyStep() {
  if (companyWizardState.step > 1) {
    companyWizardState.step--;
    renderCompanyWizard();
  }
}

export function nextCompanyStep() {
  if (!canEdit()) return;
  const d = companyWizardState.data;
  if (companyWizardState.step === 1) {
    if (!d.companhiaNome.trim() || !d.companhiaCnpj.trim()) {
      showToast('Campos Obrigatórios', 'Informe ao menos o Nome e o CNPJ da Companhia.', 'warning');
      return;
    }
    companyWizardState.step = 2;
    renderCompanyWizard();
  } else if (companyWizardState.step === 2) {
    if (!d.redeNome.trim() || !d.redeCnpj.trim()) {
      showToast('Campos Obrigatórios', 'Informe ao menos o Nome e o CNPJ da Rede.', 'warning');
      return;
    }
    if (!d.redeEndereco) autoFillWizardCep();
    companyWizardState.step = 3;
    renderCompanyWizard();
  } else if (companyWizardState.step === 3) {
    if (d.canais.length === 0) {
      showToast('Selecione um Canal', 'Escolha ao menos um canal comercial.', 'warning');
      return;
    }
    companyWizardState.step = 4;
    renderCompanyWizard();
  } else if (companyWizardState.step === 4) {
    // Efetivar criação unificada
    const ts = getCurrentTimestamp();
    const newId = Math.max(...state.companiesNetworks.map(c => c.id)) + 1;
    const newRecord = {
      id: newId,
      companhia: {
        nome: d.companhiaNome,
        razaoSocial: d.companhiaRazao || d.companhiaNome,
        nomeCorporativo: d.companhiaCorp || d.companhiaNome.toUpperCase(),
        cnpj: d.companhiaCnpj,
        slug: d.companhiaNome.toLowerCase().replace(/\s+/g, '-'),
        observacoes: ''
      },
      rede: {
        nome: d.redeNome,
        razaoSocial: d.redeRazao || d.redeNome,
        nomeCorporativo: d.redeCorp || d.redeNome.toUpperCase(),
        cnpj: d.redeCnpj,
        cep: d.redeCep || '01310-100',
        endereco: d.redeEndereco || 'Av. Paulista',
        numero: d.redeNumero || '100',
        bairro: d.redeBairro || 'Centro',
        cidade: d.redeCidade || 'São Paulo',
        uf: d.redeUf || 'SP'
      },
      canais: [...d.canais],
      status: 'Ativo',
      criadoEm: ts.full,
      ultimaAlteracao: ts.full,
      usuarioUltimaAlteracao: getCurrentUserEmail()
    };

    state.companiesNetworks.unshift(newRecord);
    registerAudit('Companhia', newId, newRecord.companhia.nome, 'Criação Unificada (Company + Network)', '—', `Rede: ${newRecord.rede.nome} (${newRecord.canais.join(', ')})`, 'Tela');
    closeCompanyWizard();
    renderMain();
    showToast('Cadastro Concluído', `Companhia "${newRecord.companhia.nome}" e Rede "${newRecord.rede.nome}" criadas com sucesso!`, 'success');
  }
}

// -----------------------------------------------------------------------
// 7. DRAWER DE VISUALIZAÇÃO / EDIÇÃO DE COMPANHIA E REDE + AUDITORIA
// -----------------------------------------------------------------------
export let companyDrawerState: { id: number | null; tab: string; editMode: boolean } = {
  id: null,
  tab: 'dados',
  editMode: false
};

export function openCompanyDrawer(id: number, tab = 'dados', editMode = false) {
  companyDrawerState = {
    id,
    tab,
    editMode: editMode && canEdit()
  };
  const drawer = document.getElementById('companyDrawer')!;
  drawer.classList.remove('hidden');
  drawer.classList.add('flex');
  renderCompanyDrawer();
}

export function closeCompanyDrawer() {
  const drawer = document.getElementById('companyDrawer')!;
  drawer.classList.add('hidden');
  drawer.classList.remove('flex');
}

export function switchCompanyDrawerTab(tab: string) {
  companyDrawerState.tab = tab;
  renderCompanyDrawer();
}

export function renderCompanyDrawer() {
  const item = state.companiesNetworks.find(c => c.id === companyDrawerState.id);
  if (!item) return;

  document.getElementById('cdDrawerTitle')!.textContent = `${item.companhia.nome} — ${item.rede.nome}`;
  document.getElementById('cdDrawerSubtitle')!.textContent = `ID #${item.id} • Criado em ${item.criadoEm}`;
  document.getElementById('cdDrawerBadge')!.textContent = item.status;
  document.getElementById('cdDrawerBadge')!.className = `text-xs font-semibold px-2.5 py-0.5 rounded-full ${item.status === 'Ativo' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`;

  const itemLogs = state.auditLogs.filter(l => (l.entidadeTipo === 'Companhia' || l.entidadeTipo === 'Rede') && l.entidadeId === item.id);
  document.getElementById('cdHistoryCount')!.textContent = String(itemLogs.length);

  // Estilo das abas
  document.getElementById('cdTabDados')!.className = companyDrawerState.tab === 'dados'
    ? 'py-3 text-sm font-semibold border-b-2 border-brand-600 text-brand-600 transition'
    : 'py-3 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-800 transition';
  document.getElementById('cdTabHistorico')!.className = companyDrawerState.tab === 'historico'
    ? 'py-3 text-sm font-semibold border-b-2 border-brand-600 text-brand-600 transition flex items-center gap-1.5'
    : 'py-3 text-sm font-medium border-b-2 border-transparent text-slate-500 hover:text-slate-800 transition flex items-center gap-1.5';

  const body = document.getElementById('companyDrawerBody')!;
  const footer = document.getElementById('companyDrawerFooter')!;

  if (companyDrawerState.tab === 'dados') {
    const disabled = !companyDrawerState.editMode ? 'disabled' : '';
    const inputStyle = companyDrawerState.editMode
      ? 'bg-white border-slate-300 focus:border-brand-500'
      : 'bg-slate-50 border-slate-200 text-slate-700';

    renderRegion(body, `
      <form id="editCompanyForm" class="space-y-6 text-xs">
        <!-- Bloco Companhia -->
        <div class="space-y-3">
          <div class="flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 class="text-sm font-bold text-slate-900">Dados da Companhia</h3>
            <span class="text-[11px] text-slate-400">Entidade: Company</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Nome da Companhia</label>
              <input id="edCompNome" type="text" value="${escapeHtml(item.companhia.nome)}" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Nome Corporativo</label>
              <input id="edCompCorp" type="text" value="${escapeHtml(item.companhia.nomeCorporativo)}" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}" />
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold text-slate-600 mb-1">Razão Social</label>
              <input id="edCompRazao" type="text" value="${escapeHtml(item.companhia.razaoSocial)}" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}" />
            </div>
          </div>
        </div>

        <!-- Bloco Rede & Endereço -->
        <div class="space-y-3">
          <div class="flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 class="text-sm font-bold text-slate-900">Dados da Rede & Endereço</h3>
            <span class="text-[11px] text-slate-400">Entidade: Network</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Nome da Rede</label>
              <input id="edRedeNome" type="text" value="${escapeHtml(item.rede.nome)}" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}" />
            </div>
            <div>
              <label for="edRedeCorp" class="block font-semibold text-slate-600 mb-1">Nome Corporativo</label>
              <input id="edRedeCorp" type="text" value="${escapeHtml(item.rede.nomeCorporativo)}" ${disabled} class="w-full px-3 py-2 text-sm border rounded-xl ${inputStyle}" />
            </div>
            <div>
              <label for="edRedeRazao" class="block font-semibold text-slate-600 mb-1">Razão Social</label>
              <input id="edRedeRazao" type="text" value="${escapeHtml(item.rede.razaoSocial)}" ${disabled} class="w-full px-3 py-2 text-sm border rounded-xl ${inputStyle}" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Status</label>
              <select id="edRedeStatus" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}">
                <option value="Ativo" ${escapeHtml(item.status === 'Ativo' ? 'selected' : '')}>Ativo</option>
                <option value="Inativo" ${escapeHtml(item.status === 'Inativo' ? 'selected' : '')}>Inativo</option>
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">CEP</label>
              <input id="edRedeCep" type="text" oninput="this.value=formatCEP(this.value); if (this.value.length === 9) document.getElementById('edRedeEnd').value=lookupCepData(this.value).endereco" value="${escapeHtml(item.rede.cep)}" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-sm font-mono border rounded-xl ${escapeHtml(inputStyle)}" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Número</label>
              <input id="edRedeNumero" type="text" value="${escapeHtml(item.rede.numero)}" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}" />
            </div>
            <div class="sm:col-span-2">
              <label class="block font-semibold text-slate-600 mb-1">Logradouro</label>
              <input id="edRedeEnd" type="text" value="${escapeHtml(item.rede.endereco)}" ${escapeHtml(disabled)} class="w-full px-3 py-2 text-sm border rounded-xl ${escapeHtml(inputStyle)}" />
            </div>
          </div>
        </div>

        <!-- Canais -->
        <div class="space-y-2">
          <label class="block text-sm font-bold text-slate-900 border-b border-slate-200 pb-2">Canais Habilitados</label>
          <div class="flex flex-wrap gap-3 pt-1">
            ${['Varejo', 'Brand Shop', 'Agent Sales'].map(ch => `
              <label class="inline-flex items-center gap-2 px-3 py-2 rounded-xl border ${escapeHtml(item.canais.includes(ch) ? 'border-brand-500 bg-brand-50/60' : 'border-slate-200')} cursor-pointer">
                <input type="checkbox" name="edCanais" value="${escapeHtml(ch)}" ${escapeHtml(item.canais.includes(ch) ? 'checked' : '')} ${escapeHtml(disabled)} class="rounded text-brand-600" />
                <span class="font-semibold text-slate-800">${escapeHtml(ch)}</span>
              </label>
            `).join('')}
          </div>
        </div>
      </form>
    `);

    if (companyDrawerState.editMode) {
      renderRegion(footer, `
        <button onclick="companyDrawerState.editMode=false; renderCompanyDrawer()" class="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100">Cancelar</button>
        <button onclick="saveCompanyEdits()" class="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm">Salvar Alterações</button>
      `);
    } else {
      renderRegion(footer, `
        <button onclick="closeCompanyDrawer()" class="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100">Fechar</button>
        ${canEdit() ? `<button onclick="companyDrawerState.editMode=true; renderCompanyDrawer()" class="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm flex items-center gap-1.5"><i data-lucide="pencil" class="w-3.5 h-3.5"></i><span>Editar Cadastro</span></button>` : ''}
      `);
    }
  } else {
    // Aba Histórico de Alterações
    renderRegion(body, `
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <p class="text-xs text-slate-500">Trilha de auditoria completa com rastreabilidade de origem.</p>
        </div>
        ${itemLogs.length === 0 ? `
          <div class="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
            Nenhuma alteração registrada para este item ainda.
          </div>
        ` : `
          <div class="overflow-x-auto border border-slate-200 rounded-xl">
            <table class="w-full text-left text-xs">
              <thead class="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase">
                <tr>
                  <th class="py-2.5 px-3">Data/Hora</th>
                  <th class="py-2.5 px-3">Campo</th>
                  <th class="py-2.5 px-3">Anterior → Novo</th>
                  <th class="py-2.5 px-3">Usuário</th>
                  <th class="py-2.5 px-3">Origem</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${itemLogs.map(log => `
                  <tr>
                    <td class="py-2.5 px-3 whitespace-nowrap text-slate-600">${escapeHtml(log.data)} <span class="text-slate-400">${escapeHtml(log.hora)}</span></td>
                    <td class="py-2.5 px-3 font-semibold text-slate-800">${escapeHtml(log.campo)}</td>
                    <td class="py-2.5 px-3">
                      <span class="line-through text-rose-500">${escapeHtml(log.valorAnterior)}</span>
                      <span class="mx-1 text-slate-400">→</span>
                      <span class="font-semibold text-emerald-700">${escapeHtml(log.valorNovo)}</span>
                    </td>
                    <td class="py-2.5 px-3 text-slate-500 truncate max-w-[130px]">${escapeHtml(log.usuario)}</td>
                    <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">${escapeHtml(log.origem)}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `);
    renderRegion(footer, `<button onclick="closeCompanyDrawer()" class="px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100">Fechar</button>`);
  }
  paintIcons();
}

export function saveCompanyEdits() {
  if (!canEdit() || !companyDrawerState.editMode) return;
  const item = state.companiesNetworks.find(c => c.id === companyDrawerState.id);
  if (!item) return;

  const value = (id: string) => (document.getElementById(id) as HTMLInputElement).value.trim();
  const checked = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="edCanais"]:checked')).map(el => el.value);
  if (!checked.length || !value('edCompNome') || !value('edRedeNome')) {
    showToast('Validação', 'Informe os nomes e mantenha pelo menos um canal selecionado.', 'warning');
    return;
  }
  const audit = (type: string, name: string, field: string, oldValue: string, newValue: string) => {
    if (oldValue !== newValue) registerAudit(type, item.id, name, field, oldValue, newValue);
    return newValue;
  };
  const compName = value('edCompNome');
  const networkName = value('edRedeNome');
  const previousNetworkName = item.rede.nome;
  const cep = formatCEP(value('edRedeCep'));
  const cepChanged = cep !== item.rede.cep && cep.length === 9;
  const location = cepChanged ? lookupCepData(cep) : item.rede;
  const comp = (field: string, before: string, after: string) => audit('Companhia', compName, field, before, after);
  const net = (field: string, before: string, after: string) => audit('Rede', networkName, field, before, after);
  Object.assign(item.companhia, {
    nome: comp('Nome Companhia', item.companhia.nome, compName),
    nomeCorporativo: comp('Nome Corporativo', item.companhia.nomeCorporativo, value('edCompCorp')),
    razaoSocial: comp('Razão Social', item.companhia.razaoSocial, value('edCompRazao'))
  });
  Object.assign(item.rede, {
    nome: net('Nome Rede', item.rede.nome, networkName),
    razaoSocial: net('Razão Social', item.rede.razaoSocial, value('edRedeRazao')),
    nomeCorporativo: net('Nome Corporativo', item.rede.nomeCorporativo, value('edRedeCorp')),
    cep: net('CEP', item.rede.cep, cep),
    numero: net('Número', item.rede.numero, value('edRedeNumero')),
    endereco: net('Logradouro', item.rede.endereco, value('edRedeEnd')),
    cidade: net('Cidade', item.rede.cidade, location.cidade),
    uf: net('UF', item.rede.uf, location.uf)
  });
  item.status = net('Status', item.status, value('edRedeStatus'));
  net('Canal', item.canais.join(', '), checked.join(', '));
  item.canais = checked;
  if (networkName !== previousNetworkName) {
    for (const p of state.pdvs.filter(p => p.redeId === item.id)) p.redeNome = networkName;
  }

  const ts = getCurrentTimestamp();
  item.ultimaAlteracao = ts.full;
  item.usuarioUltimaAlteracao = getCurrentUserEmail();

  companyDrawerState.editMode = false;
  renderCompanyDrawer();
  renderMain();
  showToast('Alterações Salvas', 'Os dados cadastrais e o histórico de auditoria foram atualizados.', 'success');
}
