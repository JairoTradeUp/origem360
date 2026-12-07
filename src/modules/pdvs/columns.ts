import type { state } from '../../mocks/store';

export type Pdv = typeof state.pdvs[number];
export const pdvColumns = [
  'CNPJ', 'Rede', 'Nome', 'Razão Social', 'CEP', 'Endereço', 'Número', 'Cidade', 'UF',
  'Status', 'Canal', 'Operadoras', 'Código Claro', 'Regional Claro', 'Agência',
  'Loja Habitada', 'CustCode', 'Regional TIM'
] as const;

export function pdvValues(p: Pdv) {
  return [
    p.cnpj, p.redeNome, p.nome, p.razaoSocial, p.cep, p.endereco, p.numero, p.cidade, p.uf,
    p.status, p.canal, p.operadoras.join(', '), p.claro.codigoClaro, p.claro.regionalClaro,
    p.claro.agencia, p.claro.lojaHabitada, p.tim.custCode, p.tim.regionalTIM
  ];
}

