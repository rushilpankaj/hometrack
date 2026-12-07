import { useEffect, useRef, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { checklist, expenses, inspections } from './data';
import { Badge, Fact, Icon, Logo, mt, Room, split } from './lib';
import { useStore } from './store';
import { propById } from './components';

const ownerNav: [string, string, string][] = [
  ['/inicio', 'home', 'Home'], ['/imoveis', 'bld', 'Imóveis'], ['/rendas', 'coin', 'Rendas'], ['/despesas', 'rec', 'Despesas'],
  ['/manutencao', 'wr', 'Manutenção'], ['/inspeccoes', 'clip', 'Inspecções'], ['/documentos', 'file', 'Documentos'], ['/relatorios', 'chart', 'Relatórios'],
];
const adminNav: [string, string, string][] = [
  ['/gestor', 'home', 'Dashboard'], ['/gestor/imoveis', 'bld', 'Imóveis'], ['/gestor/proprietarios', 'user', 'Proprietários'],
  ['/gestor/inquilinos', 'users', 'Inquilinos'], ['/gestor/rendas', 'coin', 'Rendas'], ['/gestor/ocorrencias', 'wr', 'Ocorrências'],
  ['/gestor/prestadores', 'star', 'Prestadores'], ['/gestor/inspeccoes', 'clip', 'Inspecções'], ['/gestor/documentos', 'file', 'Documentos'],
];

export function Layout() {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const isAdmin = pathname.startsWith('/gestor');
  const items = isAdmin ? adminNav : ownerNav;
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="app">
      <nav className={`side${open ? ' open' : ''}`} aria-label="Menu principal">
        <div className="logo"><Logo />HomeTrack</div>
        {items.map(([to, ic, label]) => (
          <NavLink key={to} to={to} end={to === '/gestor'} className={({ isActive }) => (isActive ? 'on' : '')}><Icon name={ic} />{label}</NavLink>
        ))}
        <div className="sp" />
        <NavLink to="/configuracoes" className={({ isActive }) => (isActive ? 'on' : '')}><Icon name="gear" />Configurações</NavLink>
        <NavLink to="/"><Icon name="out" />Sair</NavLink>
      </nav>
      <main className="main">
        <div className="top" style={{ marginBottom: 8 }}>
          <button className="btn menu" aria-label="Abrir menu" onClick={() => setOpen(o => !o)}><Icon name="menu" /></button>
          <span />
          <div className="role" role="group" aria-label="Perfil">
            <button className={!isAdmin ? 'on' : ''} onClick={() => nav('/inicio')}>Proprietário</button>
            <button className={isAdmin ? 'on' : ''} onClick={() => nav('/gestor')}>Gestor HomeTrack</button>
          </div>
        </div>
        <Outlet />
        <p className="xs mut" style={{ marginTop: 40 }}>Protótipo de demonstração com dados fictícios. Nenhum pagamento ou documento é real.</p>
      </main>
    </div>
  );
}

export const PageHead = ({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) => (
  <div className="top">
    <div><h1>{title}</h1>{sub && <p className="mut" style={{ margin: '6px 0 0' }}>{sub}</p>}</div>
    {children}
  </div>
);

function Dialog({ children }: { children: ReactNode }) {
  const { closeModal } = useStore();
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') closeModal(); };
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [closeModal]);
  return (
    <div className="ov" role="dialog" aria-modal="true" onClick={e => { if (e.target === e.currentTarget) closeModal(); }}>
      <div className="dlg"><button ref={ref} className="btn x" aria-label="Fechar" onClick={closeModal}>✕</button>{children}</div>
    </div>
  );
}

function PaymentForm() {
  const { adminProperties, registerPayment, closeModal, say } = useStore();
  const firstPending = Math.max(0, adminProperties.findIndex(p => p.status === 'Pendente'));
  const [idx, setIdx] = useState(firstPending);
  const [value, setValue] = useState(adminProperties[firstPending].rent);
  const s = split(value);
  return (
    <form style={{ marginTop: 16 }} onSubmit={e => { e.preventDefault(); registerPayment(idx); closeModal(); say('Pagamento registado. Saldo a transferir calculado.'); }}>
      <div className="f"><label htmlFor="pi">Imóvel</label>
        <select id="pi" value={idx} onChange={e => { const i = +e.target.value; setIdx(i); setValue(adminProperties[i].rent); }}>
          {adminProperties.map((p, i) => <option key={p.name} value={i}>{p.name} ({p.status})</option>)}
        </select></div>
      <div className="f"><label htmlFor="pv">Valor recebido (MT)</label><input id="pv" type="number" min={0} value={value} onChange={e => setValue(+e.target.value || 0)} /></div>
      <div className="f"><label htmlFor="pd">Data</label><input id="pd" defaultValue="21/11/2026" /></div>
      <p className="sm mut">Comissão {mt(s.commission)} + IVA {mt(s.vat)} · a transferir {mt(s.net)}</p>
      <button className="btn pri" type="submit">Registar pagamento</button>
    </form>
  );
}

export function Modals() {
  const { modal, providers } = useStore();
  if (!modal) return null;
  if (modal.kind === 'provider') {
    const v = providers[modal.name];
    if (!v) return null;
    return (
      <Dialog>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <span className="dot" style={{ width: 48, height: 48 }}><Icon name="wr" size={22} /></span>
          <div><h2>{modal.name}</h2><div className="mut sm">{v.specialty}</div></div>
        </div>
        <div style={{ margin: '16px 0' }}><Badge>Prestador aprovado</Badge></div>
        <div className="facts"><Fact label="Avaliação">{v.rating} / 5</Fact><Fact label="Intervenções realizadas">{v.jobs}</Fact><Fact label="Tempo médio de resposta">{v.response}</Fact></div>
        <h3 style={{ margin: '22px 0 8px' }}>Histórico de desempenho</h3>
        <table><thead><tr><th>Data</th><th>Serviço</th><th className="r">Avaliação</th></tr></thead>
          <tbody>{v.history.map(h => <tr key={h[0] + h[1]}><td className="sm">{h[0]}</td><td>{h[1]}</td><td className="r">{h[2]}</td></tr>)}</tbody></table>
        <p className="xs mut" style={{ marginTop: 14 }}>Prestador externo da rede HomeTrack, avaliado antes da primeira intervenção.</p>
      </Dialog>
    );
  }
  if (modal.kind === 'expense') {
    const e = expenses.find(x => x.id === modal.id)!;
    return (
      <Dialog>
        <h2>{e.title}</h2>
        <div className="facts" style={{ margin: '16px 0' }}><Fact label="Valor">{mt(e.value)}</Fact><Fact label="Data">{e.date}</Fact><Fact label="Imóvel">{propById(e.property)?.name}</Fact><Fact label="Estado">{e.status}</Fact></div>
        <p className="sm" style={{ margin: 0 }}>{e.description}</p>
        <div className="inv">
          <div className="hd"><b>{e.provider}</b><span className="mut">Factura simulada</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{e.title}</span><span>{mt(e.value)}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontWeight: 800 }}><span>Total</span><span>{mt(e.value)}</span></div>
          <p className="xs mut" style={{ margin: '12px 0 0' }}>Documento ilustrativo do protótipo. Não é uma factura real.</p>
        </div>
      </Dialog>
    );
  }
  if (modal.kind === 'inspection') {
    const x = inspections[modal.index];
    return (
      <Dialog>
        <h2>{x.title}</h2><div className="sm mut" style={{ margin: '4px 0 14px' }}>Apartamento Sommerschield · {x.date}</div>
        <ul className="chk">{checklist.map(t => <li key={t}><span>{t}</span>{t === x.flagged ? <Badge kind="warn">A acompanhar</Badge> : <Badge>Conforme</Badge>}</li>)}</ul>
        <h3 style={{ margin: '18px 0 6px' }}>Observações</h3><p style={{ margin: 0 }}>{x.notes}</p>
        <div className="pics"><Room k={0} /><Room k={1} /><Room k={2} /></div>
        <p className="xs mut">Imagens ilustrativas.</p>
      </Dialog>
    );
  }
  if (modal.kind === 'document') {
    return (
      <Dialog>
        <h2>{modal.name}</h2>
        <div className="inv" style={{ minHeight: 240 }}>
          <div className="hd"><b>HomeTrack</b><span className="mut">Pré-visualização</span></div>
          <p className="sm mut">Documento de demonstração. No produto real, o PDF abre aqui.</p>
          {[90, 75, 82].map(w => <div key={w} style={{ height: 10, background: 'var(--line)', borderRadius: 4, margin: '10px 0', width: `${w}%` }} />)}
        </div>
      </Dialog>
    );
  }
  return <Dialog><h2>Registar pagamento</h2><PaymentForm /></Dialog>;
}

export function Toast() {
  const { toast } = useStore();
  return <div className={`toast${toast ? ' on' : ''}`} role="status">{toast}</div>;
}
