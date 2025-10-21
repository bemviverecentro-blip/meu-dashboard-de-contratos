import { useEffect, useState } from 'react';
import { startAutoUpdate, stopAutoUpdate } from './googleSheetsApi';
import './App.css';

// Componente para Card de Métrica
function MetricCard({ titulo, valor, subtitulo, cor, isFuturo, tipo = 'numero', diasParaFuturo = 0 }) {
  // Função para formatar valores baseado no tipo
  const formatarValor = (val, tipo) => {
    if (tipo === 'dinheiro') {
      if (typeof val === 'number' && val > 1000) {
        return `R$ ${(val / 1000).toFixed(1)}k`;
      }
      if (typeof val === 'number') {
        return `R$ ${val.toFixed(2)}`;
      }
      return val;
    } else if (tipo === 'numero') {
      // Para números simples (contratos, colaboradores, etc)
      return typeof val === 'number' ? Math.round(val) : val;
    }
    return val;
  };

  // Gerar cor dinâmica para projeções futuras
  const getProjecaoColor = () => {
    if (!isFuturo) return cor;
    
    // Cores em gradiente para projeções (do mais claro ao mais vibrante)
    const cores = [
      'projecao-1', // Mais claro (meses mais distantes)
      'projecao-2',
      'projecao-3',
      'projecao-4'  // Mais vibrante (meses mais próximos)
    ];
    
    // Calcular qual cor usar baseado na distância do mês
    const indice = Math.min(diasParaFuturo, cores.length - 1);
    return cores[indice];
  };

  return (
    <div className={`metric-card ${isFuturo ? getProjecaoColor() : cor} ${isFuturo ? 'futuro' : ''}`}>
      <h3>{titulo}</h3>
      <p className="valor">{formatarValor(valor, tipo)}</p>
      {subtitulo && <p className="subtitulo">{subtitulo}</p>}
      {isFuturo && <span className="badge-futuro">Projeção</span>}
    </div>
  );
}

// Componente para Gráfico de Barras
function BarChart({ dados, titulo }) {
  const maxValor = Math.max(...Object.values(dados).map(v => v.totalContratos || v.totalContratosProjetado || 0));
  
  return (
    <div className="chart-container">
      <h3>{titulo}</h3>
      <div className="bar-chart">
        {Object.entries(dados).map(([chave, item]) => (
          <div key={chave} className="bar-item">
            <div className="bar-wrapper">
              <div 
                className={`bar ${item.isFuturo ? 'bar-futuro' : 'bar-ativo'}`}
                style={{
                  height: `${((item.totalContratos || item.totalContratosProjetado || 0) / maxValor) * 100}%`
                }}
              >
                <span className="bar-value">
                  {item.totalContratos || item.totalContratosProjetado || 0}
                </span>
              </div>
            </div>
            <p className="bar-label">{item.mes.substring(0, 3)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Componente para Gráfico de Linha (Valores)
function LineChart({ dados, titulo }) {
  const maxValor = Math.max(...Object.values(dados).map(v => v.valorTotal || v.valorProjetado || 0));
  const valores = Object.values(dados);
  
  return (
    <div className="chart-container">
      <h3>{titulo}</h3>
      <div className="line-chart">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline
            points={valores.map((item, idx) => {
              const x = (idx / (valores.length - 1)) * 100;
              const y = 100 - ((item.valorTotal || item.valorProjetado || 0) / maxValor) * 100;
              return `${x},${y}`;
            }).join(' ')}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2"
          />
        </svg>
        <div className="line-labels">
          {valores.map((item, idx) => (
            <p key={idx}>{item.mes.substring(0, 3)}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

// Componente para Lista de Contratos
function ContratosList({ contratos, mesSelecionado }) {
  const contratosFiltrados = mesSelecionado === 'todos' 
    ? contratos 
    : contratos.filter(c => c.mes === mesSelecionado);

  return (
    <div className="contratos-list">
      <h3>Contratos Ativos ({contratosFiltrados.length})</h3>
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Empresa</th>
              <th>Mês</th>
              <th>Valor</th>
              <th>Colaboradores</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {contratosFiltrados.map(contrato => (
              <tr key={contrato.id} className={contrato.isFuturo ? 'futuro' : ''}>
                <td>{contrato.empresa}</td>
                <td>{contrato.mes}</td>
                <td>R$ {contrato.valor.toFixed(2)}</td>
                <td>{contrato.colaboradores}</td>
                <td>
                  <span className={`status ${contrato.isFuturo ? 'projecao' : 'ativo'}`}>
                    {contrato.isFuturo ? 'Projeção' : 'Ativo'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Função para calcular dias até o mês futuro
function calcularDiasParaMes(mesNumero, ano) {
  const hoje = new Date();
  const mesAlvo = new Date(ano, mesNumero - 1, 1);
  const diasDiferenca = Math.ceil((mesAlvo - hoje) / (1000 * 60 * 60 * 24));
  
  // Retornar um índice de 0 a 3 baseado na distância
  if (diasDiferenca > 90) return 0;      // Mais de 3 meses = cor 1
  if (diasDiferenca > 60) return 1;      // 2-3 meses = cor 2
  if (diasDiferenca > 30) return 2;      // 1-2 meses = cor 3
  return 3;                               // Menos de 1 mês = cor 4 (mais vibrante)
}

// Componente Principal
export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mesSelecionado, setMesSelecionado] = useState('todos');
  const [abaMeses, setAbaMeses] = useState('geral');

  useEffect(() => {
    startAutoUpdate((newData) => {
      setData(newData);
      setLoading(false);
    });

    return () => stopAutoUpdate();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Carregando dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Erro ao carregar dados</h2>
        <p>{error}</p>
      </div>
    );
  }

  if (!data) {
    return <div className="loading-container">Nenhum dado disponível</div>;
  }

  const { contratos, metricas, projections, resumoGeral } = data;
  const meses = Object.keys(metricas).sort((a, b) => {
    const [mesA, anoA] = a.split(' ');
    const [mesB, anoB] = b.split(' ');
    return parseInt(anoA) - parseInt(anoB) || metricas[a].mesNumero - metricas[b].mesNumero;
  });

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1>📊 CONTROLE DE CONTRATOS ATIVOS</h1>
          <p>Gestão Completa de Serviços 2025 - Bem Viver.</p>
        </div>
        <div className="header-status">
          <span className="status-badge">Atualizado em tempo real</span>
        </div>
      </header>

      {/* Resumo Geral */}
      <section className="section resumo-geral">
        <h2>Resumo Geral</h2>
        <div className="metrics-grid">
          <MetricCard 
            titulo="Total de Contratos" 
            valor={resumoGeral.totalContratos}
            cor="blue"
            tipo="numero"
          />
          <MetricCard 
            titulo="Valor Total" 
            valor={resumoGeral.valorTotal}
            cor="green"
            tipo="dinheiro"
          />
          <MetricCard 
            titulo="Colaboradores" 
            valor={resumoGeral.totalColaboradores}
            cor="purple"
            tipo="numero"
          />
          <MetricCard 
            titulo="Contratos Ativos" 
            valor={resumoGeral.contratosAtivos}
            cor="orange"
            tipo="numero"
          />
          <MetricCard 
            titulo="Projeções Futuras" 
            valor={resumoGeral.valorProjetadoTotal}
            cor="pink"
            tipo="dinheiro"
            isFuturo={true}
          />
        </div>
      </section>

      {/* Gráficos Comparativos */}
      <section className="section graficos">
        <h2>Análise Comparativa</h2>
        <div className="charts-grid">
          <BarChart dados={metricas} titulo="Total de Contratos por Mês" />
          <LineChart dados={metricas} titulo="Valor Total por Mês" />
        </div>
      </section>

      {/* Projeções Futuras */}
      {Object.keys(projections).length > 0 && (
        <section className="section projections">
          <h2>📈 Projeções Futuras</h2>
          <div className="metrics-grid">
            {Object.entries(projections).map(([chave, proj]) => {
              const diasParaMes = calcularDiasParaMes(proj.mesNumero, proj.ano);
              return (
                <MetricCard
                  key={chave}
                  titulo={`${proj.mes} ${proj.ano}`}
                  valor={proj.valorProjetado}
                  subtitulo={`${proj.totalContratosProjetado} contratos`}
                  cor="cyan"
                  tipo="dinheiro"
                  isFuturo={true}
                  diasParaFuturo={diasParaMes}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Detalhes por Mês */}
      <section className="section detalhes-mes">
        <h2>Detalhes por Mês</h2>
        
        <div className="mes-selector">
          <button 
            className={abaMeses === 'geral' ? 'active' : ''}
            onClick={() => setAbaMeses('geral')}
          >
            Visão Geral
          </button>
          {meses.map(mes => (
            <button
              key={mes}
              className={abaMeses === mes ? 'active' : ''}
              onClick={() => setAbaMeses(mes)}
            >
              {mes}
            </button>
          ))}
        </div>

        {abaMeses === 'geral' ? (
          <div className="mes-content">
            <div className="mes-cards">
              {meses.map(mes => {
                const metrica = metricas[mes];
                return (
                  <div key={mes} className="mes-card">
                    <h3>{mes}</h3>
                    <div className="mes-info">
                      <p><strong>Contratos:</strong> {metrica.totalContratos}</p>
                      <p><strong>Valor:</strong> R$ {metrica.valorTotal.toFixed(2)}</p>
                      <p><strong>Colaboradores:</strong> {metrica.totalColaboradores}</p>
                      <span className={`mes-status ${metrica.isFuturo ? 'futuro' : 'ativo'}`}>
                        {metrica.isFuturo ? 'Projeção' : 'Ativo'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mes-content">
            <div className="mes-detail">
              <h3>{abaMeses}</h3>
              <div className="mes-metrics">
                <MetricCard 
                  titulo="Total de Contratos" 
                  valor={metricas[abaMeses].totalContratos}
                  cor="blue"
                  tipo="numero"
                />
                <MetricCard 
                  titulo="Valor Total" 
                  valor={metricas[abaMeses].valorTotal}
                  cor="green"
                  tipo="dinheiro"
                />
                <MetricCard 
                  titulo="Colaboradores" 
                  valor={metricas[abaMeses].totalColaboradores}
                  cor="purple"
                  tipo="numero"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Lista de Contratos */}
      <section className="section lista-contratos">
        <h2>Lista de Contratos</h2>
        
        <div className="filtro-mes">
          <label>Filtrar por mês:</label>
          <select value={mesSelecionado} onChange={(e) => setMesSelecionado(e.target.value)}>
            <option value="todos">Todos os meses</option>
            {meses.map(mes => (
              <option key={mes} value={metricas[mes].mes}>
                {mes}
              </option>
            ))}
          </select>
        </div>

        <ContratosList contratos={contratos} mesSelecionado={mesSelecionado} />
      </section>

      {/* Footer */}
      <footer className="app-footer">
        <p>Dashboard atualizado automaticamente a cada 10 segundos</p>
        <p>© 2025 Bem Viver Centro - Todos os direitos reservados</p>
      </footer>
    </div>
  );
}