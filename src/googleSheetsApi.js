// src/googleSheetsApi.js
// VERSÃO CORRIGIDA - LÊ TODAS AS ABAS E PROCESSA DADOS POR MÊS

// =================================================================
// CONFIGURAÇÃO
// =================================================================
const API_KEY = 'AIzaSyBAGCN7YY4VfbvkJNpqBJHGoXvP0OwjUz4';
const SPREADSHEET_ID = '1aoaKlj-j0RMQ65_yp5VDQJ-Z1JnaS_lkAhyEMnBjFrg';
const UPDATE_INTERVAL = 10000; // 10 segundos

// Lista de todas as abas que você tem
const SHEET_NAMES = [
  'Janeiro 2025',
  'Fevereiro 2025',
  'Março 2025',
  'Abril 2025',
  'Maio 2025',
  'Junho 2025',
  'Julho 2025',
  'Agosto 2025',
  'Setembro 2025',
  'Outubro 2025',
  'Novembro 2025',
  'Dezembro 2025'
];

// =================================================================

let updateIntervalId = null;

// Função para converter valor monetário
function parseCurrency(currencyString) {
  if (typeof currencyString !== 'string') return 0;
  const number = parseFloat(
    currencyString.replace('R$', '').replace(/\./g, '').replace(',', '.').trim()
  );
  return isNaN(number) ? 0 : number;
}

// Função para extrair o mês e ano do nome da aba
function extractMonthFromSheetName(sheetName) {
  // Exemplo: "Janeiro 2025" -> { month: "Janeiro", year: 2025, monthNumber: 1 }
  const months = {
    'Janeiro': 1, 'Fevereiro': 2, 'Março': 3, 'Abril': 4,
    'Maio': 5, 'Junho': 6, 'Julho': 7, 'Agosto': 8,
    'Setembro': 9, 'Outubro': 10, 'Novembro': 11, 'Dezembro': 12
  };
  
  const parts = sheetName.split(' ');
  const monthName = parts[0];
  const year = parseInt(parts[1], 10);
  const monthNumber = months[monthName] || 0;
  
  return { month: monthName, year, monthNumber };
}

// Função para verificar se um mês é futuro
function isFutureMonth(monthNumber, year) {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1; // getMonth() retorna 0-11
  
  if (year > currentYear) return true;
  if (year === currentYear && monthNumber > currentMonth) return true;
  return false;
}

// Função para buscar dados de uma aba específica
async function fetchSheetData(sheetName) {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${encodeURIComponent(sheetName)}!A2:J?key=${API_KEY}`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`⚠️ Erro ao buscar aba "${sheetName}":`, response.status);
      return [];
    }
    
    const data = await response.json();
    return data.values || [];
  } catch (error) {
    console.error(`❌ Erro ao buscar aba "${sheetName}":`, error);
    return [];
  }
}

// Função para processar dados de uma aba
function processSheetData(rows, sheetName) {
  const { month, year, monthNumber } = extractMonthFromSheetName(sheetName);
  const isFuture = isFutureMonth(monthNumber, year);
  
  const contratos = rows.map((row, index) => ({
    id: `${sheetName}-${index}`,
    empresa: row[0] || '',
    cnpj: row[1] || '',
    telefone: row[2] || '',
    cidade: row[3] || '',
    escritorio: row[4] || '',
    servicos: row[5] || '',
    colaboradores: parseInt(row[6], 10) || 0,
    valor: parseCurrency(row[7]),
    contrato: row[8] || '',
    vigencia: row[9] || '',
    mes: month,
    ano: year,
    mesNumero: monthNumber,
    isFuturo: isFuture,
    sheetName: sheetName
  })).filter(c => c.empresa);
  
  return contratos;
}

// Função para calcular métricas por mês
function calculateMonthMetrics(contratos) {
  const metricas = {};
  
  contratos.forEach(contrato => {
    const chave = `${contrato.mes} ${contrato.ano}`;
    
    if (!metricas[chave]) {
      metricas[chave] = {
        mes: contrato.mes,
        ano: contrato.ano,
        mesNumero: contrato.mesNumero,
        isFuturo: contrato.isFuturo,
        totalContratos: 0,
        valorTotal: 0,
        totalColaboradores: 0,
        contratos: []
      };
    }
    
    metricas[chave].totalContratos += 1;
    metricas[chave].valorTotal += contrato.valor;
    metricas[chave].totalColaboradores += contrato.colaboradores;
    metricas[chave].contratos.push(contrato);
  });
  
  return metricas;
}

// Função para calcular projeções (CORRIGIDA - soma valores reais dos meses futuros)
function calculateProjections(metricas) {
  const projections = {};
  
  // Percorrer todas as métricas e separar as futuras
  Object.entries(metricas).forEach(([chave, metrica]) => {
    if (metrica.isFuturo) {
      projections[chave] = {
        mes: metrica.mes,
        ano: metrica.ano,
        mesNumero: metrica.mesNumero,
        isFuturo: true,
        totalContratosProjetado: metrica.totalContratos,
        valorProjetado: metrica.valorTotal
      };
    }
  });
  
  return projections;
}

// Função principal para buscar e processar todos os dados
async function fetchAllData() {
  console.log("🚀 Iniciando busca de dados de todas as abas...");
  
  try {
    // Buscar dados de todas as abas
    const allSheetData = await Promise.all(
      SHEET_NAMES.map(sheetName => fetchSheetData(sheetName))
    );
    
    // Processar dados de cada aba
    let todosOsContratos = [];
    SHEET_NAMES.forEach((sheetName, index) => {
      const processedData = processSheetData(allSheetData[index], sheetName);
      todosOsContratos = [...todosOsContratos, ...processedData];
    });
    
    console.log(`✅ Total de ${todosOsContratos.length} contratos carregados`);
    
    // Calcular métricas por mês
    const metricas = calculateMonthMetrics(todosOsContratos);
    
    // Calcular projeções (agora com valores reais dos meses futuros)
    const projections = calculateProjections(metricas);
    
    // Calcular resumo geral
    const contratosAtivos = todosOsContratos.filter(c => !c.isFuturo);
    const contratosFuturos = todosOsContratos.filter(c => c.isFuturo);
    
    const resumoGeral = {
      totalContratos: contratosAtivos.length, // Apenas contratos ativos (meses passados/atuais)
      valorTotal: contratosAtivos.reduce((sum, c) => sum + c.valor, 0),
      totalColaboradores: contratosAtivos.reduce((sum, c) => sum + c.colaboradores, 0),
      contratosAtivos: contratosAtivos.length,
      contratosProjetados: contratosFuturos.length,
      valorProjetadoTotal: contratosFuturos.reduce((sum, c) => sum + c.valor, 0) // Soma real dos valores futuros
    };
    
    return {
      contratos: todosOsContratos,
      metricas,
      projections,
      resumoGeral
    };
    
  } catch (error) {
    console.error("❌ Erro ao buscar dados:", error);
    throw error;
  }
}

// Função para iniciar atualização automática
export function startAutoUpdate(callback) {
  console.log(`⏱️ Iniciando atualização automática a cada ${UPDATE_INTERVAL / 1000} segundos...`);
  
  // Busca inicial
  fetchAllData()
    .then(data => {
      console.log("✅ Dados iniciais carregados!");
      callback(data);
    })
    .catch(error => {
      console.error("❌ Erro ao carregar dados iniciais:", error);
    });
  
  // Atualização periódica
  updateIntervalId = setInterval(() => {
    fetchAllData()
      .then(data => {
        console.log("🔄 Dados atualizados!");
        callback(data);
      })
      .catch(error => {
        console.error("❌ Erro ao atualizar dados:", error);
      });
  }, UPDATE_INTERVAL);
}

// Função para parar atualização automática
export function stopAutoUpdate() {
  if (updateIntervalId) {
    clearInterval(updateIntervalId);
    console.log("⏹️ Atualização automática parada.");
  }
}

// Função para buscar dados uma única vez
export async function fetchAndProcessAllData() {
  return await fetchAllData();
}