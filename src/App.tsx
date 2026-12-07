import { HashRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { Logo } from './lib';
import { StoreProvider } from './store';
import { Layout, Modals, Toast } from './shell';
import { Dashboard, Documents, Expenses, Inspections, Maintenance, OccurrenceDetail, Properties, PropertyDetail, Rents, Report, Settings } from './pages/owner';
import { AdminDashboard, AdminList, AdminOccurrences, NewOccurrence } from './pages/admin';

function Login() {
  const nav = useNavigate();
  return (
    <div className="login">
      <div className="art">
        <div className="logo" style={{ padding: 0 }}><Logo size={36} />HomeTrack</div>
        <div>
          <h1>Delegue a gestão, não o controlo.</h1>
          <p style={{ color: '#c9d2de', maxWidth: 440, marginTop: 16 }}>Rendas, despesas, manutenção e inspecções dos seus imóveis em Maputo, num único lugar.</p>
        </div>
        <div className="flow" style={{ gridTemplateColumns: '1fr auto 1fr auto 1fr', maxWidth: 520, margin: 0 }}>
          <div className="st f" style={{ background: '#ffffff14', borderColor: '#ffffff22' }}>Inquilino</div><span className="ar">→</span>
          <div className="st f" style={{ background: '#ffffff14', borderColor: '#ffffff22' }}>HomeTrack</div><span className="ar">→</span>
          <div className="st" style={{ background: 'var(--acc)', borderColor: 'var(--acc)', color: '#fff' }}>Proprietário</div>
        </div>
      </div>
      <div className="fm">
        <form onSubmit={e => { e.preventDefault(); nav('/inicio'); }}>
          <h2 style={{ fontSize: 28 }}>Entrar</h2>
          <p className="mut sm" style={{ margin: '6px 0 22px' }}>Aceda ao portal dos seus imóveis.</p>
          <div className="f"><label htmlFor="em">E-mail</label><input id="em" type="email" defaultValue="carlos.nhantumbo@exemplo.co.mz" autoComplete="off" /></div>
          <div className="f"><label htmlFor="pw">Palavra-passe</label><input id="pw" type="password" defaultValue="demonstracao" autoComplete="off" /></div>
          <button className="btn pri" style={{ width: '100%', justifyContent: 'center' }} type="submit">Entrar</button>
          <button className="btn" style={{ width: '100%', justifyContent: 'center', marginTop: 10 }} type="button" onClick={() => nav('/inicio')}>Entrar como proprietário</button>
          <button className="link" style={{ width: '100%', marginTop: 10 }} type="button" onClick={() => nav('/gestor')}>Entrar como gestor HomeTrack</button>
          <p className="demo">Protótipo: não existe autenticação real e nada do que escrever é enviado.</p>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/inicio" element={<Dashboard />} />
            <Route path="/imoveis" element={<Properties />} />
            <Route path="/imovel/:id" element={<PropertyDetail />} />
            <Route path="/rendas" element={<Rents />} />
            <Route path="/despesas" element={<Expenses />} />
            <Route path="/manutencao" element={<Maintenance />} />
            <Route path="/ocorrencia/:id" element={<OccurrenceDetail />} />
            <Route path="/inspeccoes" element={<Inspections />} />
            <Route path="/documentos" element={<Documents />} />
            <Route path="/relatorios" element={<Report />} />
            <Route path="/configuracoes" element={<Settings />} />
            <Route path="/gestor" element={<AdminDashboard />} />
            <Route path="/gestor/ocorrencias" element={<AdminOccurrences />} />
            <Route path="/gestor/ocorrencia/:id" element={<OccurrenceDetail admin />} />
            <Route path="/gestor/nova-ocorrencia" element={<NewOccurrence />} />
            {(['imoveis', 'proprietarios', 'inquilinos', 'rendas', 'prestadores', 'inspeccoes', 'documentos'] as const).map(s => (
              <Route key={s} path={`/gestor/${s}`} element={<AdminList section={s} />} />
            ))}
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Modals />
        <Toast />
      </HashRouter>
    </StoreProvider>
  );
}
