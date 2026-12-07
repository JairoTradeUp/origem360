// Templates preservados da referência.
import { state, saveMocks } from "../../mocks/store";
import { renderRegion, paintIcons } from "../../components/common/region";
import { canEdit, showToast } from "../../components/common/feedback";
import { renderCompaniesView } from "../../modules/companies-networks/companies";
import { renderPdvsView } from "../../modules/pdvs/pdvs";
import { renderImportHistoryView, renderAuditView } from "../../modules/history/history";

export function navigateTo(view: string) {
  state.currentView = view;
  updateNavHighlight();
  renderMain();
}

export function updateNavHighlight() {
  document.querySelectorAll<HTMLElement>('.nav-item').forEach(button => {
    if (button.dataset.nav === state.currentView) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
}

export function changeUserRole(newRole: string) {
  state.role = newRole;
  document.getElementById('mockControls')?.classList.toggle('hidden', !canEdit());
  for (const id of ['companyWizardModal', 'companyDrawer', 'pdvModal', 'importWizardModal']) {
    const dialog = document.getElementById(id);
    dialog?.classList.add('hidden');
    dialog?.classList.remove('flex');
  }
  const banner = document.getElementById('readOnlyBanner')!;
  if (!canEdit()) {
    banner.classList.remove('hidden');
    document.getElementById('readOnlyRoleName')!.textContent = newRole;
  } else {
    banner.classList.add('hidden');
  }
  renderMain();
  showToast('Perfil de Acesso Alterado', `Você agora está operando como ${newRole}.`, 'info');
}

export function setUiState(newState: string) {
  state.uiState = newState;
  document.querySelectorAll('.ui-state-btn').forEach(btn => {
    if (btn.getAttribute('data-uistate') === newState) {
      btn.className = 'ui-state-btn px-2.5 py-1 rounded-lg text-xs font-semibold transition bg-white text-brand-700 shadow-sm';
    } else {
      btn.className = 'ui-state-btn px-2.5 py-1 rounded-lg text-xs font-medium transition text-slate-600 hover:text-slate-900';
    }
  });
  renderMain();
}

export function renderMain() {
  saveMocks();
  const main = document.getElementById('mainContent')!;
  if (state.currentView === 'companias') {
    renderRegion(main, renderCompaniesView());
  } else if (state.currentView === 'pdvs') {
    renderRegion(main, renderPdvsView());
  } else if (state.currentView === 'importacoes') {
    renderRegion(main, renderImportHistoryView());
  } else if (state.currentView === 'auditoria') {
    renderRegion(main, renderAuditView());
  }
  paintIcons();
}
