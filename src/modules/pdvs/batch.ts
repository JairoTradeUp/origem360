import { formatCEP, formatCNPJ, getCurrentTimestamp, getCurrentUserEmail, registerAudit } from '../../components/common/feedback';
import { state } from '../../mocks/store';
import { pdvColumns, type Pdv } from './columns';

export type InputRow = { line: number; values: Record<string, string> };
export type ValidationRow = { line: number; name: string; cnpj: string; field: string; message: string; status: 'Sucesso' | 'Aviso' | 'Erro'; pdv?: Pdv };

const digits = (value: string) => value.replace(/\D/g, '');
export const sameCnpj = (left: string, right: string) => digits(left) === digits(right);

export function validateBatch(rows: InputRow[], inclusion: boolean, scopes: string[]): ValidationRow[] {
  const current = new Map(state.pdvs.map(p => [digits(p.cnpj), p]));
  const networks = new Map(state.companiesNetworks.map(r => [r.rede.nome.toLowerCase(), r]));
  const seen = new Set<string>();
  let id = state.pdvs.reduce((max, p) => Math.max(max, p.id), 0);
  const ts = getCurrentTimestamp();

  return rows.map(({ line, values }) => {
    const key = digits(values.CNPJ ?? '');
    const cnpj = formatCNPJ(key);
    const old = current.get(key);
    const name = values.Nome || old?.nome || '—';
    const result = { line, name, cnpj };
    const reject = (field: string, message: string): ValidationRow => ({ ...result, field, message, status: 'Erro' });
    if (key.length !== 14 || /^(\d)\1+$/.test(key)) return reject('CNPJ', 'CNPJ inválido — registro rejeitado');
    if (seen.has(key)) return reject('CNPJ', 'CNPJ repetido no arquivo');
    seen.add(key);
    if (inclusion && old) return reject('CNPJ', 'PDV já cadastrado');
    if (!inclusion && !old) return reject('CNPJ', 'PDV não encontrado para atualização');
    const enabled = (scope: string) => inclusion || scopes.includes(scope);
    const value = (column: typeof pdvColumns[number], scope: string, fallback = '') =>
      enabled(scope) ? values[column] || fallback : fallback;
    const networkName = value('Rede', 'Cadastral', old?.redeNome);
    const network = networks.get(networkName.toLowerCase());
    if (!network) return reject('Rede', 'Rede não encontrada');
    if (name === '—') return reject('Nome', 'Nome obrigatório');
    const status = value('Status', 'Status', old?.status || 'Ativo');
    if (!['Ativo', 'Inativo'].includes(status)) return reject('Status', 'Informe Ativo ou Inativo');
    const canal = value('Canal', 'Canal', old?.canal || network.canais[0]);
    if (!network.canais.includes(canal)) return reject('Canal', 'Canal não habilitado para a rede');
    const operadoras = [...new Set(value('Operadoras', 'Operadora', old?.operadoras.join(', ') ?? '').split(/[,;|]/).map(s => s.trim()).filter(Boolean))];
    if (!operadoras.length || operadoras.some(op => !['Claro', 'TIM'].includes(op))) return reject('Operadoras', 'Informe Claro ou TIM');
    const agencia = value('Agência', 'Agência', old?.claro.agencia);
    const warning = operadoras.includes('Claro') && !agencia && enabled('Agência');
    const cep = value('CEP', 'Cadastral', old?.cep);
    if (cep && digits(cep).length !== 8) return reject('CEP', 'CEP deve conter oito dígitos');
    const lojaHabitada = value('Loja Habitada', 'Operadora', old?.claro.lojaHabitada || 'Não');
    if (!['Sim', 'Não'].includes(lojaHabitada)) return reject('Loja Habitada', 'Informe Sim ou Não');

    const pdv: Pdv = {
      id: old?.id ?? ++id, cnpj, redeId: network.id, redeNome: network.rede.nome,
      nome: value('Nome', 'Cadastral', old?.nome || name), razaoSocial: value('Razão Social', 'Cadastral', old?.razaoSocial || name),
      cep: formatCEP(cep), endereco: value('Endereço', 'Cadastral', old?.endereco),
      numero: value('Número', 'Cadastral', old?.numero), cidade: value('Cidade', 'Cadastral', old?.cidade),
      uf: value('UF', 'Cadastral', old?.uf).toUpperCase(),
      status, canal, operadoras,
      claro: operadoras.includes('Claro') ? {
        codigoClaro: value('Código Claro', 'Operadora', old?.claro.codigoClaro),
        regionalClaro: value('Regional Claro', 'Regional', old?.claro.regionalClaro),
        agencia: agencia || 'AG-Padrão', lojaHabitada
      } : { codigoClaro: '', regionalClaro: '', agencia: '', lojaHabitada: 'Não' },
      tim: operadoras.includes('TIM') ? {
        custCode: value('CustCode', 'Operadora', old?.tim.custCode),
        regionalTIM: value('Regional TIM', 'Regional', old?.tim.regionalTIM).toUpperCase()
      } : { custCode: '', regionalTIM: '' },
      criadoEm: old?.criadoEm ?? ts.full, ultimaAlteracao: ts.full, usuarioUltimaAlteracao: getCurrentUserEmail()
    };
    if (operadoras.includes('TIM') && pdv.tim.regionalTIM && !/^(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$/.test(pdv.tim.regionalTIM)) {
      return reject('Regional TIM', 'Informe a UF da Regional TIM');
    }
    return { ...result, pdv, field: warning ? 'Agência' : '', message: warning ? 'Campo "Agência" vazio — será importado com agência padrão' : 'Pronto para processamento', status: warning ? 'Aviso' : 'Sucesso' };
  });
}

export function auditPdvChanges(before: Pdv, after: Pdv, source: 'Tela' | 'Importação') {
  const oldValues = [
    before.nome, before.razaoSocial, before.cnpj, before.redeNome, before.cep, before.endereco,
    before.numero, before.cidade, before.uf, before.status, before.canal, before.operadoras.join(', '),
    before.claro.codigoClaro, before.claro.regionalClaro, before.claro.agencia, before.claro.lojaHabitada,
    before.tim.custCode, before.tim.regionalTIM
  ];
  const newValues = [
    after.nome, after.razaoSocial, after.cnpj, after.redeNome, after.cep, after.endereco,
    after.numero, after.cidade, after.uf, after.status, after.canal, after.operadoras.join(', '),
    after.claro.codigoClaro, after.claro.regionalClaro, after.claro.agencia, after.claro.lojaHabitada,
    after.tim.custCode, after.tim.regionalTIM
  ];
  const fields = [...pdvColumns.slice(2, 4), ...pdvColumns.slice(0, 2), ...pdvColumns.slice(4)];
  fields.forEach((field, i) => {
    if (oldValues[i] !== newValues[i]) registerAudit('PDV', after.id, after.nome, field, oldValues[i], newValues[i], source);
  });
}

