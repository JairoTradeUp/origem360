import { createRoot } from 'react-dom/client';
import { canEdit, showToast } from '../common/feedback';
import { expandMocks, resetMocks } from '../../mocks/store';
import { clearUploads } from '../../modules/history/exports';
import { renderMain } from './navigation';

function loadVolume() {
  if (!canEdit()) return;
  expandMocks();
  renderMain();
  showToast('Volume Simulado', 'Companhias, PDVs, importações e auditorias de demonstração disponíveis.');
}

function reset() {
  if (!canEdit()) return;
  resetMocks();
  clearUploads();
  renderMain();
  showToast('Dados Redefinidos', 'Os registros originais foram restaurados.');
}

function MockControls() {
  const className = 'dashboard-tool';
  return (
    <>
      <button type="button" className={className} onClick={loadVolume}>Simular volume</button>
      <button type="button" className={className} onClick={reset}>Redefinir dados mockados</button>
    </>
  );
}

export function mountMockControls() {
  createRoot(document.getElementById('mockControls')!).render(<MockControls />);
}

