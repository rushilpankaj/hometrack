import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OTHER_OPEN_OCCURRENCES, properties, UPCOMING_INSPECTIONS, type Occurrence } from '../data';
import { Badge, mt } from '../lib';
import { useStore } from '../store';
import { DocumentList, OccurrenceList } from '../components';
import { PageHead } from '../shell';

function RentsTable() {
  const { adminProperties } = useStore();
  return (
    <table className="stack">
      <thead><tr><th>Imóvel</th><th>Proprietário</th><th>Inquilino</th><th className="r">Renda</th><th>Estado</th></tr></thead>
      <tbody>{adminProperties.map(p => (
        <tr key={p.name}><td data-l="Imóvel"><b>{p.name}</b></td><td data-l="Proprietário" className="sm">{p.owner}</td><td data-l="Inquilino" className="sm">{p.tenant}</td>
          <td data-l="Renda" className="r">{mt(p.rent)}</td><td data-l="Estado"><Badge>{p.status}</Badge></td></tr>))}
      </tbody>
    </table>
  );
}

export function AdminDashboard() {
  const { adminProperties, occurrences, openModal } = useStore();
  const nav = useNavigate();
  const paid = adminProperties.filter(p => p.status === 'Pago').length;
  return (
    <>
      <PageHead title="Painel do gestor" sub="Carteira HomeTrack · Novembro de 2026">
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn pri" onClick={() => nav('/gestor/nova-ocorrencia')}>Nova ocorrência</button>
          <button className="btn nav" onClick={() => openModal({ kind: 'payment' })}>Registar pagamento</button>
        </div>
      </PageHead>
      <div className="grid g4">
        <div className="card kpi"><div className="mut sm">Imóveis geridos</div><div className="v">{adminProperties.length}</div></div>
        <div className="card kpi dark"><div className="mut sm">Rendas recebidas</div><div className="v">{paid}/{adminProperties.length}</div></div>
        <div className="card kpi"><div className="mut sm">Ocorrências abertas</div><div className="v" style={{ color: 'var(--acc)' }}>{occurrences.filter(o => o.status < 2).length + OTHER_OPEN_OCCURRENCES}</div></div>
        <div className="card kpi"><div className="mut sm">Inspecções próximas</div><div className="v">{UPCOMING_INSPECTIONS.length}</div></div>
      </div>
      <section className="card"><div className="sh"><h2>Rendas de Novembro</h2></div><RentsTable /></section>
    </>
  );
}

const TITLES: Record<string, string> = {
  imoveis: 'Imóveis', proprietarios: 'Proprietários', inquilinos: 'Inquilinos', rendas: 'Rendas',
  prestadores: 'Prestadores', inspeccoes: 'Inspecções', documentos: 'Documentos',
};

export function AdminList({ section }: { section: keyof typeof TITLES }) {
  const { adminProperties, providers, openModal, say } = useStore();
  let body;
  if (section === 'imoveis' || section === 'rendas') body = <div className="card"><RentsTable /></div>;
  else if (section === 'proprietarios') {
    const count = adminProperties.reduce<Record<string, number>>((m, p) => ({ ...m, [p.owner]: (m[p.owner] ?? 0) + 1 }), {});
    body = <div className="card"><table className="stack"><thead><tr><th>Proprietário</th><th className="r">Imóveis</th></tr></thead>
      <tbody>{Object.entries(count).map(([k, v]) => <tr key={k}><td data-l="Proprietário"><b>{k}</b></td><td data-l="Imóveis" className="r">{v}</td></tr>)}</tbody></table></div>;
  } else if (section === 'inquilinos') {
    body = <div className="card"><table className="stack"><thead><tr><th>Inquilino</th><th>Imóvel</th><th>Renda</th></tr></thead>
      <tbody>{adminProperties.map(p => <tr key={p.tenant}><td data-l="Inquilino"><b>{p.tenant}</b></td><td data-l="Imóvel" className="sm">{p.name}</td><td data-l="Renda"><Badge>{p.status}</Badge></td></tr>)}</tbody></table></div>;
  } else if (section === 'prestadores') {
    body = <div className="grid g3">{Object.entries(providers).map(([n, v]) => (
      <div className="card" key={n}><h3>{n}</h3><div className="sm mut">{v.specialty}</div>
        <div style={{ margin: '10px 0' }}><Badge>Prestador aprovado</Badge></div>
        <div className="sm">Avaliação <b>{v.rating} / 5</b> · {v.jobs} intervenções</div>
        <button className="link" onClick={() => openModal({ kind: 'provider', name: n })}>Ver desempenho</button></div>))}</div>;
  } else if (section === 'inspeccoes') {
    body = <div className="card"><table className="stack"><thead><tr><th>Imóvel</th><th>Tipo</th><th>Data</th><th>Estado</th></tr></thead>
      <tbody>{UPCOMING_INSPECTIONS.map(x => <tr key={x[0]}><td data-l="Imóvel"><b>{x[0]}</b></td><td data-l="Tipo">{x[1]}</td><td data-l="Data">{x[2]}</td><td data-l="Estado"><Badge>Agendada</Badge></td></tr>)}</tbody></table></div>;
  } else {
    body = <><DocumentList /><button className="btn" style={{ marginTop: 14 }} onClick={() => say('Documento adicionado (simulação).')}>Adicionar documento</button></>;
  }
  return <><PageHead title={TITLES[section]} />{body}</>;
}

export function AdminOccurrences() {
  const { occurrences } = useStore();
  const nav = useNavigate();
  return (
    <><PageHead title="Ocorrências" sub="Abra uma ocorrência para actualizar o estado."><button className="btn pri" onClick={() => nav('/gestor/nova-ocorrencia')}>Nova ocorrência</button></PageHead>
      <OccurrenceList list={occurrences} admin /></>
  );
}

export function NewOccurrence() {
  const { providers, addOccurrence, say } = useStore();
  const nav = useNavigate();
  const [f, setF] = useState({ property: properties[0].id, type: 'Electricidade', description: 'Tomada da sala sem corrente.', priority: 'Média' as Occurrence['priority'], provider: '', cost: '1800', status: '0' });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    addOccurrence({
      title: `${f.type}: ${f.description}`, property: f.property, status: (+f.status as 0 | 1), reportedBy: 'HomeTrack', date: '21/11/2026',
      description: f.description, provider: f.provider || null, estimate: +f.cost || null, priority: f.priority,
      timeline: [['21 Nov', 'HomeTrack registou a ocorrência'], ...(f.provider ? [['21 Nov', `Prestador ${f.provider} seleccionado`] as [string, string]] : [])],
    });
    say('Ocorrência registada com sucesso.');
    nav('/gestor/ocorrencias');
  };
  return (
    <>
      <PageHead title="Nova ocorrência" sub="Registo pela equipa HomeTrack" />
      <form className="card" style={{ maxWidth: 640 }} onSubmit={submit}>
        <div className="grid g2" style={{ gap: '0 16px' }}>
          <div className="f"><label htmlFor="ni">Imóvel</label><select id="ni" value={f.property} onChange={set('property')}>{properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
          <div className="f"><label htmlFor="nt">Tipo de ocorrência</label><select id="nt" value={f.type} onChange={set('type')}>{['Canalização', 'Electricidade', 'Ar condicionado', 'Serralharia', 'Pintura', 'Outro'].map(t => <option key={t}>{t}</option>)}</select></div>
        </div>
        <div className="f"><label htmlFor="nd">Descrição</label><textarea id="nd" required value={f.description} onChange={set('description')} /></div>
        <div className="grid g2" style={{ gap: '0 16px' }}>
          <div className="f"><label htmlFor="np">Prioridade</label><select id="np" value={f.priority} onChange={set('priority')}><option>Baixa</option><option>Média</option><option>Alta</option></select></div>
          <div className="f"><label htmlFor="npr">Prestador</label><select id="npr" value={f.provider} onChange={set('provider')}><option value="">Por atribuir</option>{Object.keys(providers).map(n => <option key={n}>{n}</option>)}</select></div>
          <div className="f"><label htmlFor="nc">Custo estimado (MT)</label><input id="nc" type="number" min={0} step={100} value={f.cost} onChange={set('cost')} /></div>
          <div className="f"><label htmlFor="ns">Estado</label><select id="ns" value={f.status} onChange={set('status')}><option value="0">Aberta</option><option value="1">Em andamento</option></select></div>
        </div>
        <div className="f"><label htmlFor="nph">Fotografias</label><input id="nph" type="file" accept="image/*" multiple /></div>
        <button className="btn pri" type="submit">Registar ocorrência</button>
      </form>
    </>
  );
}
