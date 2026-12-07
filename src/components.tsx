import { Link } from 'react-router-dom';
import { expenses, inspections, documents, rents, properties, type Expense, type Occurrence, type Property } from './data';
import { Badge, Fact, House, Icon, mt, OCC_KIND, OCC_NAMES, split } from './lib';
import { useStore } from './store';

export const propById = (id: string) => properties.find(p => p.id === id);

export function PropertyCard({ p }: { p: Property }) {
  const last = rents[p.id].filter(r => r.status === 'Pago').at(-1);
  return (
    <div className="card prop">
      <div className="ph"><House p={p} /></div>
      <div className="bd">
        <h3>{p.name}</h3>
        <div className="sm mut">{p.location}</div>
        <div className="row"><span className="mut sm">Renda</span><b>{mt(p.rent)}/mês</b></div>
        <div className="row"><span className="mut sm">Estado</span><Badge>Ocupado</Badge></div>
        <div className="row"><span className="mut sm">Renda de {last?.month}</span><Badge kind="ok">Paga</Badge></div>
        <Link className="btn nav" style={{ marginTop: 16, width: '100%', justifyContent: 'center', textDecoration: 'none' }} to={`/imovel/${p.id}`}>Ver imóvel</Link>
      </div>
    </div>
  );
}

export function RentFlow({ p }: { p: Property }) {
  const { commission, vat, net } = split(p.rent);
  return (
    <div className="card">
      <div className="sh">
        <div><h2>Renda de Novembro</h2><div className="sm mut">{p.name} · recebida a 06/11/2026</div></div>
        <Badge kind="ok">Transferido</Badge>
      </div>
      <div className="flow">
        <div className="st"><span className="xs mut">Inquilino paga</span><b>{mt(p.rent)}</b></div>
        <span className="ar">→</span>
        <div className="st f"><span className="xs" style={{ color: '#c9d2de' }}>HomeTrack recebe</span><b>{mt(p.rent)}</b></div>
        <span className="ar">→</span>
        <div className="st c"><span className="xs mut">Comissão + IVA</span><b>{mt(commission + vat)}</b></div>
        <span className="ar">→</span>
        <div className="st" style={{ background: 'var(--okbg)', borderColor: 'transparent' }}><span className="xs mut">Proprietário recebe</span><b style={{ color: 'var(--ok)' }}>{mt(net)}</b></div>
      </div>
      <div className="brk">
        <div><span>Renda recebida</span><span className="r">{mt(p.rent)}</span></div>
        <div><span>Comissão HomeTrack (10%)</span><span className="r">− {mt(commission)}</span></div>
        <div><span>IVA sobre a comissão (16%)</span><span className="r">− {mt(vat)}</span></div>
        <div><span>Valor líquido do proprietário</span><span className="r" style={{ color: 'var(--ok)' }}>{mt(net)}</span></div>
      </div>
      <p className="xs mut" style={{ margin: '12px 0 0' }}>A renda é recebida por meios de pagamento legalmente autorizados, numa conta de cobrança separada; a receita da HomeTrack é apenas a comissão.</p>
    </div>
  );
}

export function RentTable({ id }: { id: string }) {
  return (
    <table className="stack">
      <thead><tr><th>Mês</th><th className="r">Renda</th><th>Estado</th><th>Data</th><th className="r">Líquido proprietário</th></tr></thead>
      <tbody>{rents[id].map(r => (
        <tr key={r.month}>
          <td data-l="Mês"><b>{r.month}</b></td><td data-l="Renda" className="r">{mt(r.value)}</td>
          <td data-l="Estado"><Badge>{r.status}</Badge></td><td data-l="Data" className="sm mut">{r.date}</td>
          <td data-l="Líquido" className="r">{r.status === 'Pago' ? mt(split(r.value).net) : '—'}</td>
        </tr>))}
      </tbody>
    </table>
  );
}

export function ExpenseTable({ list = expenses }: { list?: Expense[] }) {
  const { openModal } = useStore();
  if (!list.length) return <p className="mut">Sem despesas registadas.</p>;
  return (
    <table className="stack">
      <thead><tr><th>Despesa</th><th>Imóvel</th><th>Data</th><th>Prestador</th><th className="r">Valor</th><th>Estado</th><th /></tr></thead>
      <tbody>{list.map(e => (
        <tr key={e.id}>
          <td data-l="Despesa"><b>{e.title}</b></td><td data-l="Imóvel" className="sm">{propById(e.property)?.name}</td>
          <td data-l="Data" className="sm">{e.date}</td>
          <td data-l="Prestador"><button className="link" onClick={() => openModal({ kind: 'provider', name: e.provider })}>{e.provider}</button></td>
          <td data-l="Valor" className="r">{mt(e.value)}</td><td data-l="Estado"><Badge>{e.status}</Badge></td>
          <td data-l=""><button className="link" onClick={() => openModal({ kind: 'expense', id: e.id })}>Ver comprovativo</button></td>
        </tr>))}
      </tbody>
    </table>
  );
}

export function OccurrenceList({ list, admin = false }: { list: Occurrence[]; admin?: boolean }) {
  if (!list.length) return <p className="mut">Sem ocorrências.</p>;
  return (
    <div className="grid">{list.map(o => (
      <Link key={o.id} className="card" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }} to={`${admin ? '/gestor' : ''}/ocorrencia/${o.id}`}>
        <span className="dot"><Icon name={o.status === 2 ? 'check' : 'drop'} size={18} /></span>
        <div style={{ flex: 1, minWidth: 200 }}><b>{o.title}</b>
          <div className="sm mut">{propById(o.property)?.name} · {o.date} · {o.provider ?? 'prestador por atribuir'}</div></div>
        <span className="r"><b>{o.estimate ? mt(o.estimate) : 'Por orçamentar'}</b></span>
        <Badge kind={OCC_KIND[o.status]}>{OCC_NAMES[o.status]}</Badge>
      </Link>))}
    </div>
  );
}

export function InspectionCards() {
  const { openModal } = useStore();
  return (
    <div className="grid g3">{inspections.map((x, i) => (
      <div className="card" key={x.title}>
        <span className="dot" style={{ marginBottom: 12 }}><Icon name="clip" size={18} /></span>
        <h3>{x.title}</h3><div className="sm mut" style={{ margin: '4px 0 10px' }}>{x.date}</div>
        <Badge>{x.status}</Badge>
        {x.status === 'Concluída' && <div><button className="link" style={{ marginTop: 10 }} onClick={() => openModal({ kind: 'inspection', index: i })}>Abrir checklist</button></div>}
      </div>))}
    </div>
  );
}

export function DocumentList() {
  const { openModal } = useStore();
  return (
    <div className="card">{documents.map(([n, c, d]) => (
      <div className="doc" key={n}>
        <span className="ic">PDF</span>
        <div className="tx"><b>{n}</b><div className="sm mut">{c} · {d}</div></div>
        <button className="btn" onClick={() => openModal({ kind: 'document', name: n })}>Visualizar</button>
      </div>))}
    </div>
  );
}

export const PropertyFacts = ({ p }: { p: Property }) => (
  <div className="facts">
    <Fact label="Localização">{p.location}</Fact><Fact label="Tipologia">{p.type}</Fact>
    <Fact label="Estado">Ocupado</Fact><Fact label="Renda mensal">{mt(p.rent)}</Fact>
    <Fact label="Inquilino">{p.tenant}</Fact><Fact label="Próxima inspecção">{p.nextInspection}</Fact>
  </div>
);
