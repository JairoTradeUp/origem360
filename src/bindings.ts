import * as navigation from "./components/layout/navigation";
import * as feedback from "./components/common/feedback";
import * as companies from "./modules/companies-networks/companies";
import { searchCompanyFilterOptions, toggleCompanyFilterOptions } from "./modules/companies-networks/list-filters";
import * as pdvs from "./modules/pdvs/pdvs";
import * as imports from "./modules/pdvs/import-wizard";
import * as history from "./modules/history/history";
import { state } from "./mocks/store";
import { triggerExport, downloadImport } from "./modules/history/exports";

export function bindTemplateActions() {
  Object.assign(window, { state, triggerExport, downloadImport,
    changeImportOperation: imports.changeImportOperation,
    loadImportFile: imports.loadImportFile,
    exportValidationErrors: imports.exportValidationErrors,
    navigateTo: navigation.navigateTo,
    changeUserRole: navigation.changeUserRole,
    setUiState: navigation.setUiState,
    renderMain: navigation.renderMain,
    formatCNPJ: feedback.formatCNPJ,
    formatCEP: feedback.formatCEP,
    showToast: feedback.showToast,
    lookupCepData: feedback.lookupCepData,
    updateCompanyFilter: companies.updateCompanyFilter,
    clearCompanyFilters: companies.clearCompanyFilters,
    applyCompanyListFilter: companies.applyCompanyListFilter,
    searchCompanyFilterOptions,
    toggleCompanyFilterOptions,
    changeCompanyPage: companies.changeCompanyPage,
    openCompanyWizard: companies.openCompanyWizard,
    closeCompanyWizard: companies.closeCompanyWizard,
    renderCompanyWizard: companies.renderCompanyWizard,
    copyCompanyToNetwork: companies.copyCompanyToNetwork,
    handleWizardCepInput: companies.handleWizardCepInput,
    autoFillWizardCep: companies.autoFillWizardCep,
    toggleWizardChannel: companies.toggleWizardChannel,
    prevCompanyStep: companies.prevCompanyStep,
    nextCompanyStep: companies.nextCompanyStep,
    openCompanyDrawer: companies.openCompanyDrawer,
    closeCompanyDrawer: companies.closeCompanyDrawer,
    switchCompanyDrawerTab: companies.switchCompanyDrawerTab,
    renderCompanyDrawer: companies.renderCompanyDrawer,
    saveCompanyEdits: companies.saveCompanyEdits,
    updatePdvFilter: pdvs.updatePdvFilter,
    clearPdvFilters: pdvs.clearPdvFilters,
    changePdvPage: pdvs.changePdvPage,
    openPdvModal: pdvs.openPdvModal,
    closePdvModal: pdvs.closePdvModal,
    switchPdvModalTab: pdvs.switchPdvModalTab,
    renderPdvModal: pdvs.renderPdvModal,
    handlePdvCepInput: pdvs.handlePdvCepInput,
    autoFillPdvCep: pdvs.autoFillPdvCep,
    togglePdvOperadora: pdvs.togglePdvOperadora,
    savePdvForm: pdvs.savePdvForm,
    openImportWizard: imports.openImportWizard,
    closeImportWizard: imports.closeImportWizard,
    renderImportWizard: imports.renderImportWizard,
    downloadTemplateXlsx: imports.downloadTemplateXlsx,
    simulateFileUpload: imports.simulateFileUpload,
    prevImportStep: imports.prevImportStep,
    nextImportStep: imports.nextImportStep,
    openImportDetailModal: history.openImportDetailModal,
  });
  Object.defineProperty(window, "companyWizardState", { configurable: true, get: () => companies.companyWizardState });
  Object.defineProperty(window, "companyDrawerState", { configurable: true, get: () => companies.companyDrawerState });
  Object.defineProperty(window, "pdvModalState", { configurable: true, get: () => pdvs.pdvModalState });
  Object.defineProperty(window, "importWizardState", { configurable: true, get: () => imports.importWizardState });
}
