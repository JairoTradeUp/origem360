import { seed } from './seed';

const key = 'origem360.mock.v1';
const datasetKeys = ['companiesNetworks', 'pdvs', 'auditLogs', 'importHistory'] as const;

type ImportRecord = typeof seed.importHistory[number] & { arquivoReal?: boolean };
export const state: Omit<typeof seed, 'importHistory'> & { importHistory: ImportRecord[] } = structuredClone(seed);
let lastSaved: string | null = null;

try {
  const raw = localStorage.getItem(key);
  if (raw) {
    const stored = JSON.parse(raw);
    if (stored && datasetKeys.every(name => Array.isArray(stored[name]))) {
      for (const name of datasetKeys) Object.assign(state, { [name]: stored[name] });
      lastSaved = raw;
    }
  }
} catch {
  // Fall back to the seed when storage is unavailable or malformed.
}

export function saveMocks() {
  const next = JSON.stringify(Object.fromEntries(datasetKeys.map(name => [name, state[name]])));
  if (next === lastSaved) return;
  try {
    localStorage.setItem(key, next);
    lastSaved = next;
  } catch {
    // The current session continues to operate in memory.
  }
}

export function resetMocks() {
  for (const name of datasetKeys) Object.assign(state, { [name]: structuredClone(seed[name]) });
  state.companyPage = 1;
  state.pdvPage = 1;
  saveMocks();
}

export function expandMocks() {
  const suffix = (number: number) => String(number).padStart(4, '0');
  const companies = Array.from({ length: 200 }, (_, index) => {
    const base = structuredClone(seed.companiesNetworks[index % seed.companiesNetworks.length]);
    const seq = suffix(index + 1);
    return { ...base, id: 10000 + index, companhia: { ...base.companhia, nome: `Companhia Mock ${seq}`, cnpj: `93.000.000/${seq}-10` },
      rede: { ...base.rede, nome: `Rede Mock ${seq}`, cnpj: `94.000.000/${seq}-10` } };
  });
  const pdvs = Array.from({ length: 2400 }, (_, index) => {
    const base = structuredClone(seed.pdvs[index % seed.pdvs.length]);
    const company = companies[index % companies.length];
    return { ...base, id: 20000 + index, nome: `PDV Mock ${suffix(index + 1)}`, cnpj: `95.000.000/${suffix(index + 1)}-10`, redeId: company.id, redeNome: company.rede.nome };
  });
  const imports = Array.from({ length: 60 }, (_, index) => ({
    ...structuredClone(seed.importHistory[index % seed.importHistory.length]), id: `IMP-MOCK-${suffix(index + 1)}`, arquivo: `lote_mock_${suffix(index + 1)}.xlsx`
  }));
  const logs = pdvs.map((pdv, index) => ({
    ...seed.auditLogs[index % seed.auditLogs.length], id: 20000 + index, entidadeTipo: 'PDV', entidadeId: pdv.id, entidadeNome: pdv.nome
  }));
  const appendDistinct = <T extends { id: string | number }>(current: T[], incoming: T[]) => {
    const ids = new Set(current.map(item => item.id));
    current.push(...incoming.filter(item => !ids.has(item.id)));
  };
  appendDistinct(state.companiesNetworks, companies);
  appendDistinct(state.pdvs, pdvs);
  appendDistinct(state.importHistory, imports);
  appendDistinct(state.auditLogs, logs);
  saveMocks();
}

