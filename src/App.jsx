import { useMemo, useState } from 'react';
import {
  Activity, AlertCircle, AlertTriangle, ArrowDownWideNarrow, ArrowUpRight,
  Bell, Check, CheckCheck, ChevronDown, CircleAlert, Clock3, Factory,
  Filter, LayoutDashboard, Package, Search, ShieldCheck, SlidersHorizontal,
  Truck, X, Zap
} from 'lucide-react';

const initialAlerts = [
  { id:'ALT-2026-041', title:'Risco de atraso no pedido PED-2048', description:'O pedido está com prazo de entrega próximo e a ordem de produção ainda não foi iniciada.', category:'Risco de atraso', severity:'Crítico', department:'Comercial', status:'Aberto', owner:'Mariana Costa', date:'2026-12-04T08:42:00', source:'Pedido PED-2048', impact:'Entrega ao cliente pode ser comprometida em até 2 dias.', recommendation:'Validar a prioridade da ordem OP-883 e alinhar uma nova previsão com Produção e Logística.', unread:true },
  { id:'ALT-2026-040', title:'Estoque crítico de cobre eletrolítico', description:'Saldo disponível abaixo do estoque mínimo para atender à programação atual.', category:'Estoque crítico', severity:'Crítico', department:'Estoque', status:'Em andamento', owner:'Carlos Mendes', date:'2026-12-04T08:15:00', source:'MAT-COB-01 · Cobre eletrolítico', impact:'Duas ordens de produção podem sofrer interrupção.', recommendation:'Conferir o recebimento previsto e avaliar remanejamento de material entre linhas.', unread:true },
  { id:'ALT-2026-039', title:'Ordem OP-879 ultrapassou a data prevista', description:'A ordem permanece em produção após a data planejada de conclusão.', category:'Ordem atrasada', severity:'Alto', department:'Produção', status:'Aberto', owner:'João Ribeiro', date:'2026-12-04T07:50:00', source:'Ordem OP-879 · Linha 02', impact:'Pode afetar o prazo do pedido PED-2039.', recommendation:'Verificar o motivo do atraso e atualizar a previsão de conclusão.', unread:true },
  { id:'ALT-2026-038', title:'Sobrecarga na Linha de Extrusão 01', description:'A demanda programada representa 112% da capacidade disponível no turno.', category:'Sobrecarga produtiva', severity:'Alto', department:'Planejamento', status:'Em andamento', owner:'Fernanda Lima', date:'2026-12-03T17:26:00', source:'Linha EX-01', impact:'Risco de formação de fila e deslocamento de prazos.', recommendation:'Revisar a sequência de ordens e avaliar redistribuição de carga.', unread:false },
  { id:'ALT-2026-037', title:'Divergência na previsão de entrega', description:'A data informada pela transportadora diverge da data planejada no pedido.', category:'Logística', severity:'Médio', department:'Logística', status:'Aberto', owner:'Lucas Alves', date:'2026-12-03T15:10:00', source:'Pedido PED-2027', impact:'Necessário confirmar a janela de recebimento do cliente.', recommendation:'Confirmar a previsão com a transportadora e atualizar o acompanhamento.', unread:false },
  { id:'ALT-2026-036', title:'Material próximo do estoque mínimo', description:'O estoque de composto isolante está próximo do limite de segurança.', category:'Estoque crítico', severity:'Médio', department:'Estoque', status:'Resolvido', owner:'Carlos Mendes', date:'2026-12-03T11:05:00', source:'MAT-ISO-04 · Composto isolante', impact:'Possível restrição de abastecimento caso o consumo aumente.', recommendation:'Monitorar o consumo e manter o pedido de reposição acompanhado.', unread:false },
  { id:'ALT-2026-035', title:'Ordem OP-866 concluída após reprogramação', description:'A ordem foi concluída e o apontamento de produção foi atualizado.', category:'Ordem atrasada', severity:'Baixo', department:'Produção', status:'Resolvido', owner:'João Ribeiro', date:'2026-12-02T14:30:00', source:'Ordem OP-866 · Linha 03', impact:'Sem impacto pendente identificado.', recommendation:'Manter o histórico para análise de desempenho da linha.', unread:false }
];

const severityOrder = { Crítico:0, Alto:1, Médio:2, Baixo:3 };
const severityClass = { Crítico:'critical', Alto:'high', Médio:'medium', Baixo:'low' };
const dateLabel = value => new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(value)).replace('.','');
const filtersDefault = { severity:'Todas', department:'Todos', category:'Todas', status:'Todos', period:'Todos' };

function App() {
  const [alerts,setAlerts] = useState(initialAlerts);
  const [filters,setFilters] = useState(filtersDefault);
  const [query,setQuery] = useState('');
  const [activeTab,setActiveTab] = useState('Todos');
  const [selected,setSelected] = useState(null);
  const [filtersOpen,setFiltersOpen] = useState(false);
  const [sortNewest,setSortNewest] = useState(true);
  const [toast,setToast] = useState('');

  const notify = message => { setToast(message); window.setTimeout(()=>setToast(''),2400); };
  const counts = useMemo(()=>({
    total:alerts.length,
    open:alerts.filter(a=>a.status==='Aberto').length,
    progress:alerts.filter(a=>a.status==='Em andamento').length,
    critical:alerts.filter(a=>a.severity==='Crítico' && a.status!=='Resolvido').length,
    unread:alerts.filter(a=>a.unread).length
  }),[alerts]);

  const filtered = useMemo(()=>{
    const q=query.trim().toLocaleLowerCase('pt-BR');
    return alerts.filter(a=>{
      const matchesTab = activeTab==='Todos' || (activeTab==='Não lidos' ? a.unread : a.status===activeTab);
      const matchesQuery = !q || [a.id,a.title,a.description,a.department,a.owner,a.source,a.category].some(v=>v.toLocaleLowerCase('pt-BR').includes(q));
      const matchesPeriod = filters.period==='Todos' || (filters.period==='Hoje' ? new Date(a.date).toDateString()===new Date().toDateString() : Date.now()-new Date(a.date).getTime()<=7*86400000);
      return matchesTab && matchesQuery && (filters.severity==='Todas'||a.severity===filters.severity) && (filters.department==='Todos'||a.department===filters.department) && (filters.category==='Todas'||a.category===filters.category) && (filters.status==='Todos'||a.status===filters.status) && matchesPeriod;
    }).sort((a,b)=>(sortNewest?1:-1)*(new Date(b.date)-new Date(a.date)));
  },[alerts,filters,query,activeTab,sortNewest]);

  const updateAlert = (id,patch) => {
    setAlerts(current=>current.map(a=>a.id===id?{...a,...patch}:a));
    setSelected(current=>current?.id===id?{...current,...patch}:current);
  };
  const markAllRead = () => { setAlerts(current=>current.map(a=>({...a,unread:false}))); notify('Todos os alertas foram marcados como lidos.'); };
  const clearFilters = () => { setFilters(filtersDefault); setQuery(''); setActiveTab('Todos'); };
  const selectFilter = (key,value) => setFilters(current=>({...current,[key]:value}));
  const activeFilters = Object.entries(filters).filter(([key,value])=>value!==filtersDefault[key]).length;

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Activity size={20}/></div><div><strong>INDUSTRIAL</strong><span>CONTROL TOWER</span></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">
        <button className="nav-item"><LayoutDashboard size={17}/> Visão geral</button>
        <button className="nav-item"><Package size={17}/> Pedidos e estoque</button>
        <button className="nav-item"><Factory size={17}/> Produção</button>
        <button className="nav-item active"><Bell size={17}/> Central de alertas <span className="nav-count">{counts.unread}</span></button>
      </nav>
      <div className="sidebar-bottom"><div className="system-status"><span className="pulse-dot"/> Sistema operacional <small>Dados simulados · ambiente de demonstração</small></div><div className="user-profile"><div className="avatar">RL</div><div><strong>Gestor industrial</strong><small>Perfil de demonstração</small></div><ChevronDown size={15}/></div></div>
    </aside>

    <main className="main-content">
      <header className="topbar"><div className="breadcrumb">Operações <span>/</span> <strong>Central de alertas</strong></div><div className="topbar-right"><span className="live-indicator"><i/> Monitoramento ativo</span><button className="icon-button" aria-label="Notificações"><Bell size={18}/>{counts.unread>0&&<b/>}</button><div className="top-avatar">RL</div></div></header>
      <div className="page-wrap">
        <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> MONITORAMENTO OPERACIONAL</div><h1>Central de alertas</h1><p>Acompanhe riscos, identifique impactos e priorize ações da operação.</p></div><div className="heading-actions"><span className="updated-label"><Clock3 size={14}/> Atualizado agora</span><button className="button secondary" onClick={markAllRead}><CheckCheck size={16}/> Marcar todos como lidos</button></div></div>

        <section className="metric-grid">
          <Metric icon={<Bell/>} label="Alertas ativos" value={counts.open+counts.progress} detail="Aguardando tratamento" tone="blue"/>
          <Metric icon={<CircleAlert/>} label="Críticos" value={counts.critical} detail="Exigem atenção imediata" tone="red"/>
          <Metric icon={<Activity/>} label="Em andamento" value={counts.progress} detail="Com responsável definido" tone="amber"/>
          <Metric icon={<ShieldCheck/>} label="Resolvidos" value={alerts.filter(a=>a.status==='Resolvido').length} detail="No histórico de alertas" tone="green"/>
        </section>

        <section className="alert-panel">
          <div className="panel-heading"><div><h2>Alertas operacionais <span className="total-pill">{filtered.length}</span></h2><p>Eventos identificados pelas regras de monitoramento industrial</p></div><button className="button ghost" onClick={()=>setSortNewest(v=>!v)}><ArrowDownWideNarrow size={16}/> {sortNewest?'Mais recentes':'Mais antigos'}</button></div>
          <div className="tabs" role="tablist">
            {['Todos','Não lidos','Aberto','Em andamento','Resolvido'].map(tab=><button key={tab} className={activeTab===tab?'tab active':'tab'} onClick={()=>setActiveTab(tab)}>{tab}{tab==='Não lidos'&&<span>{counts.unread}</span>}</button>)}
          </div>
          <div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar por alerta, pedido, material ou responsável..." aria-label="Buscar alertas"/>{query&&<button onClick={()=>setQuery('')} aria-label="Limpar busca"><X size={15}/></button>}</div><button className={filtersOpen?'button filter-button selected':'button filter-button'} onClick={()=>setFiltersOpen(v=>!v)}><SlidersHorizontal size={16}/> Filtros {activeFilters>0&&<span>{activeFilters}</span>}</button></div>
          {filtersOpen&&<div className="filter-drawer">
            <FilterSelect label="Criticidade" value={filters.severity} onChange={v=>selectFilter('severity',v)} options={['Todas','Crítico','Alto','Médio','Baixo']}/>
            <FilterSelect label="Departamento" value={filters.department} onChange={v=>selectFilter('department',v)} options={['Todos','Comercial','Estoque','Produção','Planejamento','Logística']}/>
            <FilterSelect label="Categoria" value={filters.category} onChange={v=>selectFilter('category',v)} options={['Todas','Risco de atraso','Estoque crítico','Ordem atrasada','Sobrecarga produtiva','Logística']}/>
            <FilterSelect label="Status" value={filters.status} onChange={v=>selectFilter('status',v)} options={['Todos','Aberto','Em andamento','Resolvido']}/>
            <FilterSelect label="Período" value={filters.period} onChange={v=>selectFilter('period',v)} options={['Todos','Hoje','Últimos 7 dias']}/>
            <button className="clear-filters" onClick={clearFilters}>Limpar filtros</button>
          </div>}
          <div className="table-wrap"><table><thead><tr><th>ALERTA</th><th>CRITICIDADE</th><th>DEPARTAMENTO</th><th>RESPONSÁVEL</th><th>DATA</th><th>STATUS</th><th></th></tr></thead><tbody>
            {filtered.map(a=><tr key={a.id} className={a.unread?'unread-row':''} onClick={()=>{setSelected(a);updateAlert(a.id,{unread:false});}}>
              <td><div className="alert-title-cell"><span className={`severity-marker ${severityClass[a.severity]}`}/><div><strong>{a.title}</strong><small>{a.id} · {a.category}</small></div>{a.unread&&<span className="unread-dot"/>}</div></td>
              <td><SeverityBadge value={a.severity}/></td><td><span className="department">{a.department}</span></td><td><div className="owner"><span>{a.owner.split(' ').map(n=>n[0]).slice(0,2).join('')}</span>{a.owner}</div></td><td className="date-cell">{dateLabel(a.date)}</td><td><StatusBadge value={a.status}/></td><td><button className="row-action" aria-label={`Abrir ${a.id}`}><ArrowUpRight size={17}/></button></td>
            </tr>)}
          </tbody></table>
          {filtered.length===0&&<div className="empty-state"><div><Filter size={22}/></div><strong>Nenhum alerta encontrado</strong><p>Não há alertas para os filtros selecionados.</p><button className="button secondary" onClick={clearFilters}>Limpar filtros</button></div>}
          </div>
          <div className="table-footer"><span>Exibindo <strong>{filtered.length}</strong> de <strong>{alerts.length}</strong> alertas</span><span><i className="footer-dot"/> Dados de demonstração</span></div>
        </section>
        <div className="bottom-note"><Zap size={15}/><span><strong>Inteligência operacional:</strong> os alertas são exemplos simulados baseados em regras de negócio. Recomendações devem ser avaliadas pelos responsáveis antes de qualquer decisão operacional.</span></div>
      </div>
    </main>

    {selected&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null);}}><aside className="detail-panel">
      <div className="detail-top"><span className="detail-kicker">DETALHES DO ALERTA</span><button className="icon-button" onClick={()=>setSelected(null)} aria-label="Fechar"><X size={18}/></button></div>
      <div className="detail-id">{selected.id}</div><h2>{selected.title}</h2><div className="detail-badges"><SeverityBadge value={selected.severity}/><StatusBadge value={selected.status}/></div>
      <div className="detail-section"><h3>Descrição</h3><p>{selected.description}</p></div>
      <div className="detail-info-grid"><div><small>Departamento</small><strong>{selected.department}</strong></div><div><small>Responsável</small><strong>{selected.owner}</strong></div><div><small>Identificado em</small><strong>{dateLabel(selected.date)}</strong></div><div><small>Origem</small><strong>{selected.source}</strong></div></div>
      <div className="impact-card"><div className="impact-heading"><AlertTriangle size={16}/> Impacto operacional</div><p>{selected.impact}</p></div>
      <div className="recommendation-card"><div className="recommendation-heading"><Zap size={16}/> Ação recomendada</div><p>{selected.recommendation}</p></div>
      <div className="detail-actions">{selected.status!=='Resolvido'&&<button className="button primary full" onClick={()=>{updateAlert(selected.id,{status:selected.status==='Aberto'?'Em andamento':'Resolvido'});notify(selected.status==='Aberto'?'Alerta movido para em andamento.':'Alerta resolvido com sucesso.');}}>{selected.status==='Aberto'?<><Activity size={16}/> Assumir tratamento</>:<><Check size={16}/> Marcar como resolvido</>}</button>}{selected.status==='Resolvido'&&<div className="resolved-message"><CheckCircleIcon/> Este alerta foi resolvido.</div>}<button className="button secondary full" onClick={()=>{updateAlert(selected.id,{unread:false});notify('Alerta marcado como lido.');}}>Marcar como lido</button></div>
      <div className="detail-foot">Histórico mantido para rastreabilidade e análise operacional.</div>
    </aside></div>}
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}

function Metric({icon,label,value,detail,tone}){return <div className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><div className="metric-copy"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div><div className="metric-trend"><ArrowUpRight size={15}/></div></div>}
function SeverityBadge({value}){return <span className={`severity-badge ${severityClass[value]}`}><i/>{value}</span>}
function StatusBadge({value}){return <span className={`status-badge ${value.toLowerCase().replace(' ','-')}`}>{value}</span>}
function FilterSelect({label,value,onChange,options}){return <label className="filter-field"><span>{label}</span><select value={value} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o}>{o}</option>)}</select></label>}
function CheckCircleIcon(){return <Check size={16}/>}

export default App;
