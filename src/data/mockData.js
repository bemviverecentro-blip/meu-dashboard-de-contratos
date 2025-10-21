// Dados mockados baseados na estrutura da planilha "CONTROLE SERVIÇOS 2025 - Cianorte"
// Este arquivo simula os dados que viriam do Google Sheets

export const mockContracts = [
  {
    id: 1,
    empresa: "DGR Tornearia e Transportes LTDA",
    cnpj: "18.945.853/0001-61",
    telefone: "44 99970-3682",
    cidade: "Terra Boa",
    escritorio: "Idea Soluções",
    servicos: "PGR, PCMSO, LTCAT",
    colaboradores: 2,
    valor: 750.00,
    contrato: "Ok",
    proximaVisita: "2026-01-01",
    statusRenovacao: "ativo",
    diasParaRenovacao: 78
  },
  {
    id: 2,
    empresa: "Estudio Canon LTDA",
    cnpj: "43.624.047/0001-39",
    telefone: "44 99181-2535",
    cidade: "Terra Boa",
    escritorio: "Idea Soluções",
    servicos: "PGR, PCMSO, LTCAT",
    colaboradores: 1,
    valor: 570.00,
    contrato: "Ok",
    proximaVisita: "2026-01-01",
    statusRenovacao: "ativo",
    diasParaRenovacao: 78
  },
  {
    id: 3,
    empresa: "CiaDoGS",
    cnpj: "36.126.490/0001-60",
    telefone: "44 99184-2626",
    cidade: "Cianorte",
    escritorio: "Amazonas",
    servicos: "PGR, PCMSO, LTCAT",
    colaboradores: 1,
    valor: 484.50,
    contrato: "Ok",
    proximaVisita: "2025-11-15",
    statusRenovacao: "alerta",
    diasParaRenovacao: 15
  },
  {
    id: 4,
    empresa: "Polpetta Promoção de Vendas",
    cnpj: "27.918.806/0001-10",
    telefone: "44 99146-9309",
    cidade: "São Tomé",
    escritorio: "Contajs",
    servicos: "PGR, PCMSO, LTCAT",
    colaboradores: 48,
    valor: 2646.00,
    contrato: "Ok",
    proximaVisita: "2025-10-20",
    statusRenovacao: "vencido",
    diasParaRenovacao: -5
  },
  {
    id: 5,
    empresa: "Trevisoli Serviços",
    cnpj: "57.570.526/0001-24",
    telefone: "44 99812-4430",
    cidade: "Cianorte",
    escritorio: "Megasuit",
    servicos: "PGR, PCMSO, LTCAT",
    colaboradores: 6,
    valor: 800.00,
    contrato: "Ok",
    proximaVisita: "2025-11-25",
    statusRenovacao: "alerta",
    diasParaRenovacao: 25
  }
];

export const metricas = {
  totalContratos: 87,
  valorBrutoTotal: 73860.50,
  totalFuncionarios: 598,
  contratosVencidos: 24,
  contratosAlerta: 24,
  contratosAtencao: 13,
  contratosAtivos: 26,
  empresasAtivas: 86
};

export const valorPorMes = {
  "Janeiro 2025": 5250.50,
  "Fevereiro 2025": 4250.00,
  "Março 2025": 7497.50,
  "Abril 2025": 4560.00,
  "Maio 2025": 2570.00,
  "Junho 2025": 2470.00,
  "Julho 2025": 16830.00,
  "Agosto 2025": 9034.50,
  "Setembro 2025": 9507.50,
  "Outubro 2025": 11290.50,
  "Novembro 2025": 600.00
};

export const contratosPorEscritorio = {
  "Idea Soluções": 2,
  "Amazonas": 4,
  "Contajs": 1,
  "Megasuit": 1,
  "UNIÃO": 2,
  "Piratininga": 1,
  "Franco Japura": 2,
  "ATIVO": 1,
  "BRASIL MBS": 1,
  "Armelim": 1
};

export const contratosPorServico = {
  "PGR, PCMSO, LTCAT": 85,
  "PGR, PCMSO": 2
};
