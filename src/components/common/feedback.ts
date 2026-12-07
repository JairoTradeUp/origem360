// Templates preservados da referência.
import { state } from "../../mocks/store";
import { escapeHtml, paintIcons } from "../../components/common/region";

export function canEdit() {
  return state.role === 'AMS' || state.role === 'Sustentação';
}

export function getCurrentTimestamp() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    data: `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`,
    hora: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
    full: `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`
  };
}

export function getCurrentUserEmail() {
  if (state.role === 'AMS') return 'ams.operacoes@origem360.com.br';
  if (state.role === 'Sustentação') return 'sustentacao.n2@origem360.com.br';
  return 'consulta.externa@origem360.com.br';
}

export function formatCNPJ(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 14);
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

export function formatCEP(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return digits.replace(/^(\d{5})(\d)/, '$1-$2');
}

export function showToast(title: string, message: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') {
  const container = document.getElementById('toastContainer')!;
  const colors = {
    success: 'bg-slate-900 text-white border-emerald-500',
    info: 'bg-slate-900 text-white border-brand-500',
    warning: 'bg-amber-950 text-amber-50 border-amber-500',
    error: 'bg-rose-950 text-rose-50 border-rose-500'
  };
  const icons = {
    success: 'check-circle-2',
    info: 'info',
    warning: 'alert-triangle',
    error: 'x-circle'
  };
  const iconColors = {
    success: 'text-emerald-400',
    info: 'text-brand-400',
    warning: 'text-amber-400',
    error: 'text-rose-400'
  };

  const toast = document.createElement('div');
  toast.className = `pointer-events-auto border-l-4 ${colors[type]} rounded-xl shadow-xl p-3.5 flex items-start gap-3 fade-in`;
  toast.innerHTML = `
    <i data-lucide="${escapeHtml(icons[type])}" class="w-5 h-5 ${escapeHtml(iconColors[type])} flex-shrink-0 mt-0.5"></i>
    <div class="flex-1 text-xs">
      <p class="font-semibold text-sm">${escapeHtml(title)}</p>
      <p class="text-slate-300 mt-0.5 leading-relaxed">${escapeHtml(message)}</p>
    </div>
  `;
  container.appendChild(toast);
  paintIcons();
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 250);
  }, 4200);
}

export function registerAudit(entidadeTipo: string, entidadeId: number, entidadeNome: string, campo: string, valorAnterior: string, valorNovo: string, origem = 'Tela') {
  const ts = getCurrentTimestamp();
  state.auditLogs.unshift({
    id: Date.now() + Math.floor(Math.random() * 100),
    entidadeTipo,
    entidadeId,
    entidadeNome,
    campo,
    valorAnterior: valorAnterior || '—',
    valorNovo: valorNovo || '—',
    usuario: getCurrentUserEmail(),
    data: ts.data,
    hora: ts.hora,
    origem
  });
}

// Simulação de busca de CEP automática
const mockCepDatabase: Record<string, { endereco: string; bairro: string; cidade: string; uf: string }> = {
  '01310-100': { endereco: 'Av. Paulista', bairro: 'Bela Vista', cidade: 'São Paulo', uf: 'SP' },
  '20040-002': { endereco: 'Av. Rio Branco', bairro: 'Centro', cidade: 'Rio de Janeiro', uf: 'RJ' },
  '30130-003': { endereco: 'Av. Afonso Pena', bairro: 'Centro', cidade: 'Belo Horizonte', uf: 'MG' },
  '80010-000': { endereco: 'Rua XV de Novembro', bairro: 'Centro', cidade: 'Curitiba', uf: 'PR' },
  '40020-000': { endereco: 'Praça da Sé', bairro: 'Centro Histórico', cidade: 'Salvador', uf: 'BA' }
};

export function lookupCepData(cep: string) {
  const clean = formatCEP(cep);
  if (mockCepDatabase[clean]) return mockCepDatabase[clean];
  return {
    endereco: 'Av. Empresarial Origem 360',
    bairro: 'Distrito Comercial',
    cidade: 'São Paulo',
    uf: 'SP'
  };
}
export function renderCanalBadge(canal: string) {
  return `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border bg-gray-100 text-gray-700 border-gray-200">${escapeHtml(canal)}</span>`;
}

export function renderOperadoraBadge(op: string) {
  if (op === 'Claro') {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200"><span class="w-1.5 h-1.5 rounded-full bg-rose-600"></span>Claro</span>`;
  }
  if (op === 'TIM') {
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200"><span class="w-1.5 h-1.5 rounded-full bg-sky-600"></span>TIM</span>`;
  }
  return `<span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">${escapeHtml(op)}</span>`;
}

export function renderStatusBadge(status: string) {
  if (status === 'Ativo' || status === 'Concluído') {
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>${escapeHtml(status)}</span>`;
  }
  if (status === 'Concluído com Erros' || status === 'Processando') {
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"><span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>${escapeHtml(status)}</span>`;
  }
  return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200"><span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span>${escapeHtml(status)}</span>`;
}

export function renderSpecialUiState(entityLabel: string) {
  if (state.uiState === 'loading') {
    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs space-y-4">
        <div class="flex items-center gap-3 text-brand-600">
          <i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i>
          <span class="text-sm font-semibold">Carregando registros de ${escapeHtml(entityLabel)} em alta escala...</span>
        </div>
        <div class="space-y-3 animate-pulse">
          <div class="h-10 bg-slate-100 rounded-xl w-full"></div>
          <div class="h-12 bg-slate-50 rounded-xl w-full"></div>
          <div class="h-12 bg-slate-100 rounded-xl w-full"></div>
          <div class="h-12 bg-slate-50 rounded-xl w-full"></div>
          <div class="h-12 bg-slate-100 rounded-xl w-full"></div>
        </div>
      </div>
    `;
  }
  if (state.uiState === 'empty') {
    return `
      <div class="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center shadow-xs">
        <div class="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
          <i data-lucide="folder-open" class="w-7 h-7"></i>
        </div>
        <h3 class="text-base font-bold text-slate-900">Nenhum registro encontrado</h3>
        <p class="text-sm text-slate-500 max-w-md mx-auto mt-1">Não há dados cadastrados ou nenhum item corresponde aos filtros aplicados nesta visualização.</p>
        <div class="mt-5 flex items-center justify-center gap-3">
          <button onclick="setUiState('normal')" class="px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition">
            Restaurar Dados de Exemplo
          </button>
        </div>
      </div>
    `;
  }
  if (state.uiState === 'error') {
    return `
      <div class="bg-rose-50/60 rounded-2xl border border-rose-200 p-10 text-center shadow-xs">
        <div class="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <i data-lucide="server-crash" class="w-7 h-7"></i>
        </div>
        <h3 class="text-base font-bold text-rose-950">Falha ao consultar serviço de ${escapeHtml(entityLabel)}</h3>
        <p class="text-sm text-rose-700 max-w-md mx-auto mt-1">Tempo limite excedido ao comunicar com a API da Estrutura Comercial (Código: ERR_TIMEOUT_360). Nenhuma alteração foi perdida.</p>
        <div class="mt-5 flex items-center justify-center gap-3">
          <button onclick="setUiState('normal')" class="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition flex items-center gap-2">
            <i data-lucide="refresh-cw" class="w-4 h-4"></i>
            <span>Tentar Novamente</span>
          </button>
        </div>
      </div>
    `;
  }
  return null;
}
