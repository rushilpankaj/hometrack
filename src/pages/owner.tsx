import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { activity, expenses, OWNER_LIMIT, properties } from '../data';
import { Badge, Fact, House, Icon, mt, OCC_KIND, OCC_NAMES, split } from '../lib';
import { useStore } from '../store';
import { DocumentList, ExpenseTable, InspectionCards, OccurrenceList, propById, PropertyCard, PropertyFacts, RentFlow, RentTable } from '../components';
import { PageHead } from '../shell';

export function Dashboard() {
  const { occurrences } = useStore();
  const total = properties.reduce((a, p) => a + p.rent, 0);
  const net = properties.reduce((a, p) => a + split(p.rent).net, 0);
  const open = occurrences.filter(o => o.status < 2 && propById(o.property));
  return (
    <>
      <PageHead title="Bom dia, Carlos" sub="Aqui está o resumo dos seus imóveis."><Badge kind="acc">Novembro de 2026</Badge></PageHead>
      <div className="grid g4">
        <div className="card kpi"><div className="mut sm">Imóveis sob gestão</div><div className="v">{properties.length}</div></div>
        <div className="card kpi"><div className="mut sm">Rendas recebidas este mês</div><div className="v">{mt(total)}</div></div>
        <div className="card kpi dark"><div className="mut sm">Valor líquido transferido</div><div className="v">{mt(net)}</div><div className="xs mut">após comissão de 10% e IVA</div></div>
        <div className="card kpi"><div className="mut sm">Ocorrências abertas</div><div className="v" style={{ color: 'var(--acc)' }}>{open.length}</div></div>
      </div>
      <section>
        <div className="sh"><h2>Os meus imóveis</h2><Link className="link" to="/imoveis">Ver todos</Link></div>
        <div className="grid g3">{properties.map(p => <PropertyCard key={p.id} p={p} />)}</div>
      </section>
      <section className="grid g2">
        <div className="card"><h2 style={{ marginBottom: 8 }}>Actividade recente</h2>
          <ul className="feed">{activity.map(([ic, t, s]) => <li key={t}><span className="dot"><Icon name={ic} size={18} /></span><div><b>{t}</b><div className="sm mut">{s}</div></div></li>)}</ul></div>
        <div className="card"><h2 style={{ marginBottom: 8 }}>Ocorrências em curso</h2>
          <ul className="feed">{open.map(o => (
            <li key={o.id}><span className="dot"><Icon name="wr" size={18} /></span>
              <div style={{ flex: 1 }}><Link className="link" to={`/ocorrencia/${o.id}`}>{o.title}</Link><div className="sm mut">{propById(o.property)?.name} · {o.date}</div></div>
              <Badge kind={OCC_KIND[o.status]}>{OCC_NAMES[o.status]}</Badge></li>))}
          </ul></div>
      </section>
    </>
  );
}

export const Properties = () => (
  <><PageHead title="Imóveis" /><div className="grid g3">{properties.map(p => <PropertyCard key={p.id} p={p} />)}</div></>
);

const TABS = [['geral', 'Visão geral'], ['rendas', 'Rendas'], ['despesas', 'Despesas'], ['manutencao', 'Manutenção'], ['inspeccoes', 'Inspecções'], ['documentos', 'Documentos']] as const;
type Tab = typeof TABS[number][0];

export function PropertyDetail() {
  const { id = '' } = useParams();
  const { occurrences } = useStore();
  const [tab, setTab] = useState<Tab>('geral');
  const p = propById(id);
  if (!p) return <Navigate to="/imoveis" replace />;
  return (
    <>
      <Link className="link" to="/imoveis">← Imóveis</Link>
      <div className="top" style={{ marginTop: 10 }}>
        <div><h1>{p.name}</h1><p className="mut" style={{ margin: '6px 0 0' }}>{p.location} · inquilino {p.tenant}</p></div><Badge>Ocupado</Badge>
      </div>
      <div className="tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'geral' && <>
        <div className="grid g2"><div className="card"><PropertyFacts p={p} /></div><div className="card" style={{ padding: 0, overflow: 'hidden' }}><House p={p} h={220} /></div></div>
        <section><RentFlow p={p} /></section></>}
      {tab === 'rendas' && <><RentFlow p={p} /><section className="card"><h2 style={{ marginBottom: 10 }}>Histórico</h2><RentTable id={p.id} /></section></>}
      {tab === 'despesas' && <div className="card"><ExpenseTable list={expenses.filter(e => e.property === p.id)} /></div>}
      {tab === 'manutencao' && <OccurrenceList list={occurrences.filter(o => o.property === p.id)} />}
      {tab === 'inspeccoes' && <InspectionCards />}
      {tab === 'documentos' && <DocumentList />}
    </>
  );
}

export function OccurrenceDetail({ admin = false }: { admin?: boolean }) {
  const { id = '' } = useParams();
  const { occurrences, openModal, advanceOccurrence, removeOccurrence, say } = useStore();
  const nav = useNavigate();
  const [confirmDel, setConfirmDel] = useState(false);
  const o = occurrences.find(x => x.id === id);
  if (!o) return <Navigate to={admin ? '/gestor/ocorrencias' : '/manutencao'} replace />;
  const p = propById(o.property)!;
  return (
    <>
      <Link className="link" to={admin ? '/gestor/ocorrencias' : '/manutencao'}>← Ocorrências</Link>
      <div className="top" style={{ marginTop: 10 }}><div><h1>{o.title}</h1><p className="mut" style={{ margin: '6px 0 0' }}>{p.name}</p></div><Badge kind={OCC_KIND[o.status]}>{OCC_NAMES[o.status]}</Badge></div>
      <div className="steps">{OCC_NAMES.map((s, i) => <span key={s} className={i < o.status || o.status === 2 ? 'done' : i === o.status ? 'now' : ''}>{s}</span>)}</div>
      <div className="grid g2" style={{ marginTop: 18 }}>
        <div className="card">
          <div className="facts" style={{ marginBottom: 18 }}>
            <Fact label="Reportado por">{o.reportedBy}</Fact><Fact label="Data">{o.date}</Fact><Fact label="Prioridade">{o.priority}</Fact>
            <Fact label="Prestador">{o.provider ? <button className="link" style={{ fontSize: 17 }} onClick={() => openModal({ kind: 'provider', name: o.provider! })}>{o.provider}</button> : 'Por atribuir'}</Fact>
            <Fact label="Valor estimado">{o.estimate ? mt(o.estimate) : 'Por orçamentar'}</Fact>
          </div>
          <p className="sm mut" style={{ margin: '0 0 4px' }}>Descrição</p><p style={{ margin: 0 }}>{o.description}</p>
          {o.estimate != null && (
            <div className="auth" style={{ marginTop: 18 }}>
              <b>Autorização</b>
              <div className="ln"><span>Limite previamente autorizado</span><b>{mt(OWNER_LIMIT)}</b></div>
              <div className="ln"><span>Valor da intervenção</span><b>{mt(o.estimate)}</b></div>
              <div style={{ marginTop: 6, fontWeight: 700 }}>{o.estimate <= OWNER_LIMIT ? 'Dentro do limite autorizado. Intervenção aprovada automaticamente.' : 'Acima do limite. Aguarda autorização do proprietário.'}</div>
            </div>)}
          {admin && o.status < 2 && (
            <button className="btn pri" style={{ marginTop: 16 }} onClick={() => { advanceOccurrence(o.id); say('Estado actualizado. O proprietário vê a alteração no portal.'); }}>
              {o.status === 0 ? 'Atribuir prestador e iniciar' : 'Marcar como concluída'}
            </button>)}
          {admin && (
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--line)', display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              {!confirmDel
                ? <button className="btn" style={{ color: '#b42318', borderColor: '#f1c4bf' }} onClick={() => setConfirmDel(true)}>Eliminar ocorrência</button>
                : <>
                    <span className="sm">Eliminar esta ocorrência? Esta acção não pode ser desfeita.</span>
                    <button className="btn" style={{ background: '#b42318', borderColor: '#b42318', color: '#fff' }} onClick={() => { removeOccurrence(o.id); say('Ocorrência eliminada.'); nav('/gestor/ocorrencias'); }}>Confirmar eliminação</button>
                    <button className="btn" onClick={() => setConfirmDel(false)}>Cancelar</button>
                  </>}
            </div>)}
        </div>
        <div className="card"><h2 style={{ marginBottom: 16 }}>Histórico</h2>
          <ul className="tl">{o.timeline.map(([d, t], i) => <li key={i}><div className="d">{d}</div>{t}</li>)}</ul></div>
      </div>
    </>
  );
}

export function Maintenance() {
  const { occurrences } = useStore();
  return <><PageHead title="Manutenção e ocorrências" sub="Cada ocorrência é acompanhada do registo até à conclusão." /><OccurrenceList list={occurrences.filter(o => propById(o.property))} /></>;
}

export const Rents = () => (
  <><PageHead title="Rendas" /><RentFlow p={properties[0]} />
    {properties.map(p => <section className="card" key={p.id}><h2 style={{ marginBottom: 10 }}>{p.name}</h2><RentTable id={p.id} /></section>)}</>
);

export const Expenses = () => (
  <><PageHead title="Despesas" sub="Todas as despesas com prestador, comprovativo e estado.">
    <div className="card kpi" style={{ padding: '14px 20px' }}><div className="mut sm">Total dos últimos 3 meses</div><div className="v" style={{ fontSize: 24 }}>{mt(expenses.reduce((a, e) => a + e.value, 0))}</div></div>
  </PageHead><div className="card"><ExpenseTable /></div></>
);

export const Inspections = () => <><PageHead title="Inspecções" sub="Apartamento Sommerschield" /><InspectionCards /></>;
export const Documents = () => <><PageHead title="Documentos" /><DocumentList /></>;

export function Report() {
  const { occurrences, say } = useStore();
  const p = properties[0];
  const s = split(p.rent);
  const occ = occurrences.filter(o => o.property === p.id && o.date.endsWith('/11/2026'));
  const authorised = expenses.filter(e => e.property === p.id && e.date.endsWith('/11/2026')).reduce((a, e) => a + e.value, 0);
  return (
    <>
      <PageHead title="Relatório Novembro 2026" sub={p.name}><button className="btn pri" onClick={() => say('Relatório preparado (simulação: não é gerado PDF).')}>Exportar relatório</button></PageHead>
      <div className="grid g2">
        <div className="card brk">
          <div><span>Renda recebida</span><span className="r">{mt(p.rent)}</span></div>
          <div><span>Comissão HomeTrack (10%)</span><span className="r">− {mt(s.commission)}</span></div>
          <div><span>IVA (16%)</span><span className="r">− {mt(s.vat)}</span></div>
          <div><span>Valor líquido transferido</span><span className="r" style={{ color: 'var(--ok)' }}>{mt(s.net)}</span></div>
        </div>
        <div className="card">
          <div className="facts">
            <div><span className="sm mut">Despesas autorizadas</span><b>{mt(authorised)}</b><span className="xs mut">facturadas à parte</span></div>
            <Fact label="Ocorrências no mês">{occ.length}</Fact><Fact label="Concluídas">{occ.filter(o => o.status === 2).length}</Fact><Fact label="Em curso">{occ.filter(o => o.status < 2).length}</Fact>
          </div>
          <p className="sm mut" style={{ margin: '18px 0 0' }}>As despesas de manutenção são pagas pelo proprietário mediante factura e não alteram o valor transferido da renda.</p>
        </div>
      </div>
    </>
  );
}

export const Settings = () => (
  <><PageHead title="Configurações" />
    <div className="card" style={{ maxWidth: 560 }}><div className="facts">
      <Fact label="Proprietário">Carlos Nhantumbo</Fact><Fact label="Limite de despesa sem autorização">{mt(OWNER_LIMIT)}</Fact>
      <Fact label="Transferência da renda">Até 2 dias úteis</Fact><Fact label="Notificações">E-mail e SMS</Fact>
    </div></div></>
);
