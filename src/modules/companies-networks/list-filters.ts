import { escapeHtml } from '../../components/common/region';

export type ListFilterKey = 'companhia' | 'rede' | 'canal';

const labels = {
  companhia: ['Companhia', 'Selecionar companhias'],
  rede: ['Rede', 'Selecionar redes'],
  canal: ['Canal', 'Selecionar canais']
};

export function renderListFilter(key: ListFilterKey, options: string[], selected: string[]) {
  const [label, title] = labels[key];
  const unique = [...new Set(options)].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return `
    <details id="filter-panel-${key}" class="company-filter company-filter-multiple" name="company-filter-menu">
      <summary class="${selected.length ? 'is-filtered' : ''}">${label}</summary>
      <form class="company-filter-popover company-filter-options" onsubmit="event.preventDefault(); applyCompanyListFilter('${key}', this)">
        <header>
          <span>${title}</span>
          <button type="button" onclick="toggleCompanyFilterOptions(this.form)">Todos</button>
        </header>
        <input class="company-filter-field" type="search" placeholder="Pesquisar" aria-label="Pesquisar ${label}" oninput="searchCompanyFilterOptions(this)" />
        <div class="company-filter-option-list" role="group" aria-label="${title}">
          ${unique.map(option => `
            <label class="company-filter-option">
              <input type="checkbox" name="option" value="${escapeHtml(option)}" ${selected.includes(option) ? 'checked' : ''} />
              <span>${escapeHtml(option)}</span>
            </label>
          `).join('')}
          <p class="company-filter-no-results" hidden>Nenhuma opção encontrada.</p>
        </div>
        <footer><button type="submit">Aplicar</button></footer>
      </form>
    </details>`;
}

function optionInputs(form: HTMLFormElement) {
  return Array.from(form.querySelectorAll<HTMLInputElement>('input[name="option"]'));
}

export function toggleCompanyFilterOptions(form: HTMLFormElement) {
  const options = optionInputs(form);
  const select = options.some(input => !input.checked);
  for (const input of options) input.checked = select;
}

export function searchCompanyFilterOptions(input: HTMLInputElement) {
  const form = input.form!;
  const query = input.value.trim().toLocaleLowerCase('pt-BR');
  let matches = 0;
  for (const option of optionInputs(form)) {
    const match = option.value.toLocaleLowerCase('pt-BR').includes(query);
    option.closest('label')!.hidden = !match;
    if (match) matches++;
  }
  form.querySelector<HTMLElement>('.company-filter-no-results')!.hidden = matches > 0;
}

export function selectedCompanyFilterOptions(form: HTMLFormElement) {
  const options = optionInputs(form);
  const selected = options.filter(input => input.checked).map(input => input.value);
  return selected.length === options.length ? [] : selected;
}

