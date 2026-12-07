import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/roboto/latin-500.css';
import '@fontsource/roboto/latin-400.css';
import './styles.css';
import shell from './components/layout/shell.html?raw';
import { renderRegion } from './components/common/region';
import { renderMain, updateNavHighlight } from './components/layout/navigation';
import { mountMockControls } from './components/layout/mock-controls';
import { bindTemplateActions } from './bindings';

bindTemplateActions();
renderRegion(document.getElementById('root')!, shell);
mountMockControls();
updateNavHighlight();
renderMain();

