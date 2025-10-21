const API_KEY = import.meta.env.VITE_GOOGLE_SHEETS_API_KEY;
const SPREADSHEET_ID = '1aoaKlj-j0RMQ65_yp5VDQJ-Z1JnaS_lkAhyEMnBjFrg';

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
  'Dezembro 2025',
];

const BASE_URL = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values`;

const fetchSheetData = async (sheetName ) => {
  const range = `${sheetName}!A:Z`; // Lê todas as colunas até Z
  const url = `${BASE_URL}/${range}?key=${API_KEY}`;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Erro ao buscar dados da planilha ${sheetName}: ${response.statusText}`);
    }
    const data = await response.json();
    const rows = data.values;
    if (!rows || rows.length === 0) {
      return [];
    }

    const headers = rows[0];
    const parsedData = rows.slice(1).map(row => {
      const rowData = {};
      headers.forEach((header, index) => {
        rowData[header] = row[index];
      });
      return rowData;
    });
    return parsedData;
  } catch (error) {
    console.error("Erro ao buscar dados da planilha:", error);
    return [];
  }
};

let updateIntervalId = null;

export const startAutoUpdate = (callback) => {
  const fetchDataAndProcess = async () => {
    const allSheetsData = {};
    for (const sheetName of SHEET_NAMES) {
      allSheetsData[sheetName] = await fetchSheetData(sheetName);
    }
    callback(allSheetsData);
  };

  fetchDataAndProcess(); // Busca os dados imediatamente ao iniciar
  updateIntervalId = setInterval(fetchDataAndProcess, 10000); // Atualiza a cada 10 segundos
};

export const stopAutoUpdate = () => {
  if (updateIntervalId) {
    clearInterval(updateIntervalId);
    updateIntervalId = null;
  }
};

export const getSheetNames = () => SHEET_NAMES;

export const getSpreadsheetId = () => SPREADSHEET_ID;
