export const seed = {
  currentView: 'companias', // 'companias' | 'pdvs' | 'importacoes' | 'auditoria'
  role: 'AMS', // 'AMS' | 'Sustentação' | 'Rede' | 'Operadora'
  uiState: 'normal', // 'normal' | 'loading' | 'empty' | 'error'

  // Filtros Módulo 1: Companhias e Redes
  companyFilters: {
    companhia: [] as string[],
    rede: [] as string[],
    cnpj: '',
    canal: [] as string[],
    status: ''
  },
  companySort: { field: 'ultimaAlteracao', dir: 'desc' },
  companyPage: 1,
  companyPageSize: 5,

  // Filtros Módulo 2: PDVs
  pdvFilters: {
    nome: '',
    cnpj: '',
    rede: '',
    operadora: '',
    canal: '',
    regional: '',
    status: ''
  },
  pdvPage: 1,
  pdvPageSize: 6,

  // Filtros Auditoria Geral
  auditFilters: {
    entidade: '',
    origem: ''
  },

  // Dados Mock: Companhias e Redes
  companiesNetworks: [
    {
      id: 101,
      companhia: {
        nome: 'Grupo Via Varejo Telecom',
        razaoSocial: 'Via Varejo Telecomunicações S.A.',
        nomeCorporativo: 'VIA TELECOM CORP',
        cnpj: '33.041.260/0001-65',
        slug: 'grupo-via-varejo-telecom',
        observacoes: 'Parceiro estratégico nacional multicanal.'
      },
      rede: {
        nome: 'Casas Bahia Mobile',
        razaoSocial: 'CB Comércio de Eletrônicos Ltda',
        nomeCorporativo: 'REDE CASAS BAHIA',
        cnpj: '33.041.260/0042-30',
        cep: '09520-010',
        endereco: 'Rua João Pessoa',
        numero: '83',
        bairro: 'Centro',
        cidade: 'São Caetano do Sul',
        uf: 'SP'
      },
      canais: ['Varejo', 'Brand Shop'],
      status: 'Ativo',
      criadoEm: '12/10/2026 09:15',
      ultimaAlteracao: '28/11/2026 16:40',
      usuarioUltimaAlteracao: 'camila.souza@origem360.com.br'
    },
    {
      id: 102,
      companhia: {
        nome: 'Magalu Conectividade',
        razaoSocial: 'Magazine Luiza S.A.',
        nomeCorporativo: 'MAGALU S.A.',
        cnpj: '47.960.950/0001-21',
        slug: 'magalu-conectividade',
        observacoes: 'Operação focada em grandes centros e interior SP/MG.'
      },
      rede: {
        nome: 'Magalu Lojas Físicas',
        razaoSocial: 'Magazine Luiza Operações Regionais Ltda',
        nomeCorporativo: 'REDE MAGALU',
        cnpj: '47.960.950/0108-60',
        cep: '14400-490',
        endereco: 'Rua Voluntários da Franca',
        numero: '1465',
        bairro: 'Centro',
        cidade: 'Franca',
        uf: 'SP'
      },
      canais: ['Varejo'],
      status: 'Ativo',
      criadoEm: '15/10/2026 11:20',
      ultimaAlteracao: '30/11/2026 10:12',
      usuarioUltimaAlteracao: 'rafael.lima@origem360.com.br'
    },
    {
      id: 103,
      companhia: {
        nome: 'Allied Brasil Distribuição',
        razaoSocial: 'Allied Tecnologia Brasil S.A.',
        nomeCorporativo: 'ALLIED BRASIL',
        cnpj: '20.247.322/0001-47',
        slug: 'allied-brasil',
        observacoes: 'Gestão de quiosques e lojas próprias operadora.'
      },
      rede: {
        nome: 'Allied Brand Shops',
        razaoSocial: 'Allied Varejo Especializado Ltda',
        nomeCorporativo: 'ALLIED BRAND SHOPS',
        cnpj: '20.247.322/0015-42',
        cep: '04578-000',
        endereco: 'Av. das Nações Unidas',
        numero: '12901',
        bairro: 'Brooklin Paulista',
        cidade: 'São Paulo',
        uf: 'SP'
      },
      canais: ['Brand Shop', 'Agent Sales'],
      status: 'Ativo',
      criadoEm: '02/11/2026 14:05',
      ultimaAlteracao: '01/12/2026 08:50',
      usuarioUltimaAlteracao: 'camila.souza@origem360.com.br'
    },
    {
      id: 104,
      companhia: {
        nome: 'NorteSul Agentes Autorizados',
        razaoSocial: 'NorteSul Telecom Comércio e Serviços Ltda',
        nomeCorporativo: 'NORTESUL HOLDING',
        cnpj: '14.892.110/0001-09',
        slug: 'nortesul-agentes',
        observacoes: 'Rede regional Sul e Centro-Oeste.'
      },
      rede: {
        nome: 'NorteSul Express',
        razaoSocial: 'NorteSul Express Sul Ltda',
        nomeCorporativo: 'REDE NORTESUL',
        cnpj: '14.892.110/0004-51',
        cep: '80010-000',
        endereco: 'Rua XV de Novembro',
        numero: '510',
        bairro: 'Centro',
        cidade: 'Curitiba',
        uf: 'PR'
      },
      canais: ['Agent Sales'],
      status: 'Inativo',
      criadoEm: '05/11/2026 17:30',
      ultimaAlteracao: '20/11/2026 09:15',
      usuarioUltimaAlteracao: 'suporte.sustentacao@origem360.com.br'
    },
    {
      id: 105,
      companhia: {
        nome: 'Pernambucanas Telecom',
        razaoSocial: 'Arthur Lundgren Tecidos S.A.',
        nomeCorporativo: 'PERNAMBUCANAS',
        cnpj: '61.099.834/0001-90',
        slug: 'pernambucanas-telecom',
        observacoes: 'Expansão nacional de chips e aparelhos.'
      },
      rede: {
        nome: 'Pernambucanas Varejo',
        razaoSocial: 'Arthur Lundgren Lojas Ltda',
        nomeCorporativo: 'REDE PERNAMBUCANAS',
        cnpj: '61.099.834/0290-01',
        cep: '01046-010',
        endereco: 'Rua Conselheiro Crispiniano',
        numero: '120',
        bairro: 'República',
        cidade: 'São Paulo',
        uf: 'SP'
      },
      canais: ['Varejo', 'Agent Sales'],
      status: 'Ativo',
      criadoEm: '18/11/2026 10:00',
      ultimaAlteracao: '29/11/2026 15:22',
      usuarioUltimaAlteracao: 'rafael.lima@origem360.com.br'
    },
    {
      id: 106,
      companhia: {
        nome: 'Fast Shop Premium',
        razaoSocial: 'Fast Shop S.A.',
        nomeCorporativo: 'FAST SHOP CORP',
        cnpj: '43.708.379/0001-00',
        slug: 'fast-shop-premium',
        observacoes: 'Lojas conceito em shoppings tier 1.'
      },
      rede: {
        nome: 'Fast Shop Concept',
        razaoSocial: 'Fast Shop Operações Shopping Ltda',
        nomeCorporativo: 'FAST SHOP CONCEPT',
        cnpj: '43.708.379/0054-02',
        cep: '04543-907',
        endereco: 'Av. Presidente Juscelino Kubitschek',
        numero: '2041',
        bairro: 'Vila Nova Conceição',
        cidade: 'São Paulo',
        uf: 'SP'
      },
      canais: ['Varejo', 'Brand Shop'],
      status: 'Ativo',
      criadoEm: '21/11/2026 13:45',
      ultimaAlteracao: '01/12/2026 11:05',
      usuarioUltimaAlteracao: 'camila.souza@origem360.com.br'
    }
  ],

  // Dados Mock: PDVs
  pdvs: [
    {
      id: 5001,
      nome: 'CB Shopping Morumbi - Lj 142',
      razaoSocial: 'CB Comércio de Eletrônicos Ltda - Filial 142',
      cnpj: '33.041.260/0142-05',
      redeId: 101,
      redeNome: 'Casas Bahia Mobile',
      cep: '04707-900',
      endereco: 'Av. Roque Petroni Júnior',
      numero: '1089',
      cidade: 'São Paulo',
      uf: 'SP',
      status: 'Ativo',
      canal: 'Varejo',
      operadoras: ['Claro', 'TIM'],
      claro: {
        codigoClaro: 'CLR-SP-8841',
        regionalClaro: 'SP Capital',
        agencia: 'AG-012 Sul',
        lojaHabitada: 'Sim'
      },
      tim: {
        custCode: 'TIM-994021',
        regionalTIM: 'SP'
      },
      criadoEm: '14/10/2026 10:30',
      ultimaAlteracao: '01/12/2026 09:15',
      usuarioUltimaAlteracao: 'camila.souza@origem360.com.br'
    },
    {
      id: 5002,
      nome: 'Allied Brand Shop BarraShopping',
      razaoSocial: 'Allied Varejo Especializado Ltda - Filial RJ04',
      cnpj: '20.247.322/0019-76',
      redeId: 103,
      redeNome: 'Allied Brand Shops',
      cep: '22631-004',
      endereco: 'Av. das Américas',
      numero: '4666',
      cidade: 'Rio de Janeiro',
      uf: 'RJ',
      status: 'Ativo',
      canal: 'Brand Shop',
      operadoras: ['Claro'],
      claro: {
        codigoClaro: 'CLR-RJ-3012',
        regionalClaro: 'RJ / ES',
        agencia: 'AG-044 Barra',
        lojaHabitada: 'Sim'
      },
      tim: {
        custCode: '',
        regionalTIM: ''
      },
      criadoEm: '04/11/2026 15:10',
      ultimaAlteracao: '29/11/2026 18:00',
      usuarioUltimaAlteracao: 'rafael.lima@origem360.com.br'
    },
    {
      id: 5003,
      nome: 'Magalu Savassi Belo Horizonte',
      razaoSocial: 'Magazine Luiza Operações Regionais Ltda - Filial 309',
      cnpj: '47.960.950/0309-71',
      redeId: 102,
      redeNome: 'Magalu Lojas Físicas',
      cep: '30112-010',
      endereco: 'Av. Cristóvão Colombo',
      numero: '410',
      cidade: 'Belo Horizonte',
      uf: 'MG',
      status: 'Ativo',
      canal: 'Varejo',
      operadoras: ['TIM'],
      claro: {
        codigoClaro: '',
        regionalClaro: '',
        agencia: '',
        lojaHabitada: 'Não'
      },
      tim: {
        custCode: 'TIM-771204',
        regionalTIM: 'MG'
      },
      criadoEm: '10/11/2026 09:40',
      ultimaAlteracao: '27/11/2026 14:20',
      usuarioUltimaAlteracao: 'importacao.automatica@origem360.com.br'
    },
    {
      id: 5004,
      nome: 'NorteSul Quiosque Batel',
      razaoSocial: 'NorteSul Express Sul Ltda - Filial 08',
      cnpj: '14.892.110/0008-85',
      redeId: 104,
      redeNome: 'NorteSul Express',
      cep: '80420-090',
      endereco: 'Av. do Batel',
      numero: '1868',
      cidade: 'Curitiba',
      uf: 'PR',
      status: 'Inativo',
      canal: 'Agent Sales',
      operadoras: ['Claro', 'TIM'],
      claro: {
        codigoClaro: 'CLR-PR-1109',
        regionalClaro: 'Sul',
        agencia: 'AG-081 Curitiba',
        lojaHabitada: 'Não'
      },
      tim: {
        custCode: 'TIM-550198',
        regionalTIM: 'PR'
      },
      criadoEm: '12/11/2026 11:05',
      ultimaAlteracao: '25/11/2026 16:45',
      usuarioUltimaAlteracao: 'suporte.sustentacao@origem360.com.br'
    },
    {
      id: 5005,
      nome: 'Pernambucanas Paulista Center 3',
      razaoSocial: 'Arthur Lundgren Lojas Ltda - Filial 019',
      cnpj: '61.099.834/0019-10',
      redeId: 105,
      redeNome: 'Pernambucanas Varejo',
      cep: '01310-100',
      endereco: 'Av. Paulista',
      numero: '2064',
      cidade: 'São Paulo',
      uf: 'SP',
      status: 'Ativo',
      canal: 'Varejo',
      operadoras: ['Claro', 'TIM'],
      claro: {
        codigoClaro: 'CLR-SP-9015',
        regionalClaro: 'SP Capital',
        agencia: 'AG-003 Paulista',
        lojaHabitada: 'Sim'
      },
      tim: {
        custCode: 'TIM-998120',
        regionalTIM: 'SP'
      },
      criadoEm: '20/11/2026 14:12',
      ultimaAlteracao: '30/11/2026 17:33',
      usuarioUltimaAlteracao: 'camila.souza@origem360.com.br'
    }
  ],

  // Dados Mock: Histórico de Importações
  importHistory: [
    {
      id: 'IMP-2026-089',
      data: '01/12/2026',
      hora: '10:14',
      usuario: 'camila.souza@origem360.com.br',
      arquivo: 'carga_novos_pdvs_sp_dez26.xlsx',
      tipoOperacao: 'Inclusão em Massa',
      totalProcessado: 450,
      totalCriado: 442,
      totalAtualizado: 0,
      totalRejeitado: 8,
      status: 'Concluído com Erros',
      detalhesErros: [
        { linha: 18, cnpj: '12.345.678/0001-99', campo: 'CNPJ', motivo: 'CNPJ inválido ou dígito verificador incorreto' },
        { linha: 42, cnpj: '33.041.260/0142-05', campo: 'CNPJ', motivo: 'PDV já cadastrado na base (use modo Atualização)' },
        { linha: 109, cnpj: '47.960.950/0411-00', campo: 'Código Claro', motivo: 'Código Claro obrigatório quando operadora Claro está habilitada' }
      ]
    },
    {
      id: 'IMP-2026-088',
      data: '30/11/2026',
      hora: '16:45',
      usuario: 'rafael.lima@origem360.com.br',
      arquivo: 'atualizacao_regionais_tim_sul.xlsx',
      tipoOperacao: 'Atualização em Massa',
      totalProcessado: 1280,
      totalCriado: 0,
      totalAtualizado: 1280,
      totalRejeitado: 0,
      status: 'Concluído',
      detalhesErros: []
    },
    {
      id: 'IMP-2026-087',
      data: '29/11/2026',
      hora: '11:02',
      usuario: 'suporte.sustentacao@origem360.com.br',
      arquivo: 'lote_brandshops_nordeste_v2.xlsx',
      tipoOperacao: 'Inclusão em Massa',
      totalProcessado: 85,
      totalCriado: 0,
      totalAtualizado: 0,
      totalRejeitado: 85,
      status: 'Falhou',
      detalhesErros: [
        { linha: 1, cnpj: '-', campo: 'Estrutura Planilha', motivo: 'Coluna obrigatória "CustCode" ausente no cabeçalho do template' }
      ]
    },
    {
      id: 'IMP-2026-086',
      data: '28/11/2026',
      hora: '09:30',
      usuario: 'camila.souza@origem360.com.br',
      arquivo: 'saneamento_loja_habitada_claro.xlsx',
      tipoOperacao: 'Atualização em Massa',
      totalProcessado: 310,
      totalCriado: 0,
      totalAtualizado: 310,
      totalRejeitado: 0,
      status: 'Concluído',
      detalhesErros: []
    }
  ],

  // Dados Mock: Auditoria (Histórico de Alterações)
  auditLogs: [
    {
      id: 901,
      entidadeTipo: 'Rede',
      entidadeId: 103,
      entidadeNome: 'Allied Brand Shops',
      campo: 'Canal',
      valorAnterior: 'Brand Shop',
      valorNovo: 'Brand Shop, Agent Sales',
      usuario: 'camila.souza@origem360.com.br',
      data: '01/12/2026',
      hora: '08:50',
      origem: 'Tela'
    },
    {
      id: 902,
      entidadeTipo: 'PDV',
      entidadeId: 5001,
      entidadeNome: 'CB Shopping Morumbi - Lj 142',
      campo: 'Loja Habitada (Claro)',
      valorAnterior: 'Não',
      valorNovo: 'Sim',
      usuario: 'camila.souza@origem360.com.br',
      data: '01/12/2026',
      hora: '09:15',
      origem: 'Tela'
    },
    {
      id: 903,
      entidadeTipo: 'PDV',
      entidadeId: 5003,
      entidadeNome: 'Magalu Savassi Belo Horizonte',
      campo: 'Regional TIM',
      valorAnterior: 'SP',
      valorNovo: 'MG',
      usuario: 'importacao.automatica@origem360.com.br',
      data: '27/11/2026',
      hora: '14:20',
      origem: 'Importação'
    },
    {
      id: 904,
      entidadeTipo: 'Companhia',
      entidadeId: 101,
      entidadeNome: 'Grupo Via Varejo Telecom',
      campo: 'Nome Corporativo',
      valorAnterior: 'VIA VAREJO S.A.',
      valorNovo: 'VIA TELECOM CORP',
      usuario: 'camila.souza@origem360.com.br',
      data: '28/11/2026',
      hora: '16:40',
      origem: 'Tela'
    },
    {
      id: 905,
      entidadeTipo: 'Rede',
      entidadeId: 104,
      entidadeNome: 'NorteSul Express',
      campo: 'Status',
      valorAnterior: 'Ativo',
      valorNovo: 'Inativo',
      usuario: 'suporte.sustentacao@origem360.com.br',
      data: '20/11/2026',
      hora: '09:15',
      origem: 'Processo Automático'
    },
    {
      id: 906,
      entidadeTipo: 'PDV',
      entidadeId: 5005,
      entidadeNome: 'Pernambucanas Paulista Center 3',
      campo: 'Agência Claro',
      valorAnterior: 'AG-001 Centro',
      valorNovo: 'AG-003 Paulista',
      usuario: 'integracao.claro@origem360.com.br',
      data: '30/11/2026',
      hora: '17:33',
      origem: 'Integração'
    }
  ]
};
