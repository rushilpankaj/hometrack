export type RentStatus = 'Pago' | 'Pendente';
export type OccStatus = 0 | 1 | 2; // Aberta, Em andamento, Concluída

export interface Property {
  id: string; name: string; location: string; type: string; rent: number;
  tenant: string; tenantPhone: string; nextInspection: string; c1: string; c2: string;
}
export interface Rent { month: string; value: number; status: RentStatus; date: string }
export interface Expense {
  id: string; title: string; value: number; date: string; provider: string;
  property: string; status: 'Paga' | 'Pendente'; description: string;
}
export interface Occurrence {
  id: string; title: string; property: string; status: OccStatus; reportedBy: string; date: string;
  description: string; provider: string | null; estimate: number | null; priority: 'Baixa' | 'Média' | 'Alta';
  timeline: [string, string][];
}
export interface Provider { specialty: string; rating: string; jobs: number; response: string; history: [string, string, string][] }
export interface Inspection { title: string; date: string; status: 'Concluída' | 'Agendada'; notes: string; flagged?: string }
export interface AdminProperty { name: string; owner: string; tenant: string; rent: number; status: RentStatus }

export const COMMISSION = 0.10;
export const VAT = 0.16;
export const OWNER_LIMIT = 5000;
export const TODAY = '21/11/2026';

export const properties: Property[] = [
  { id: 'sommerschield', name: 'Apartamento Sommerschield', location: 'Sommerschield, Maputo', type: 'T3, 3.º andar', rent: 100000, tenant: 'João Manuel', tenantPhone: '84 512 3301', nextInspection: '15/01/2027', c1: '#c4553a', c2: '#1f2d3d' },
  { id: 'polana', name: 'Apartamento Polana', location: 'Polana Cimento, Maputo', type: 'T2, 5.º andar', rent: 50000, tenant: 'Ana Cossa', tenantPhone: '82 340 7718', nextInspection: '20/01/2027', c1: '#2f5d8a', c2: '#1f2d3d' },
  { id: 'coop', name: 'Moradia Coop', location: 'Bairro da Coop, Maputo', type: 'Moradia T3 com quintal', rent: 30000, tenant: 'Sérgio Macuácua', tenantPhone: '87 220 4590', nextInspection: '28/01/2027', c1: '#b7791f', c2: '#1f2d3d' },
];

export const rents: Record<string, Rent[]> = {
  sommerschield: [
    { month: 'Setembro', value: 100000, status: 'Pago', date: '07/09/2026' },
    { month: 'Outubro', value: 100000, status: 'Pago', date: '07/10/2026' },
    { month: 'Novembro', value: 100000, status: 'Pago', date: '06/11/2026' },
    { month: 'Dezembro', value: 100000, status: 'Pendente', date: 'vence 05/12/2026' },
  ],
  polana: [
    { month: 'Outubro', value: 50000, status: 'Pago', date: '06/10/2026' },
    { month: 'Novembro', value: 50000, status: 'Pago', date: '05/11/2026' },
    { month: 'Dezembro', value: 50000, status: 'Pendente', date: 'vence 05/12/2026' },
  ],
  coop: [
    { month: 'Outubro', value: 30000, status: 'Pago', date: '08/10/2026' },
    { month: 'Novembro', value: 30000, status: 'Pago', date: '06/11/2026' },
    { month: 'Dezembro', value: 30000, status: 'Pendente', date: 'vence 05/12/2026' },
  ],
};

export const expenses: Expense[] = [
  { id: 'e1', title: 'Reparação de canalização (casa de banho)', value: 4500, date: '12/11/2026', provider: 'AquaFix', property: 'sommerschield', status: 'Paga', description: 'Substituição do sifão e da torneira do lavatório com fuga.' },
  { id: 'e2', title: 'Substituição de fechadura', value: 2800, date: '04/10/2026', provider: 'Maputo Locks', property: 'sommerschield', status: 'Paga', description: 'Substituição da fechadura da porta de entrada, a pedido do proprietário.' },
  { id: 'e3', title: 'Limpeza', value: 1500, date: '02/10/2026', provider: 'CleanMaputo', property: 'polana', status: 'Paga', description: 'Limpeza geral após saída do inquilino anterior.' },
];

export const initialOccurrences: Occurrence[] = [
  { id: 'o1', title: 'Fuga de água na cozinha', property: 'sommerschield', status: 1, reportedBy: 'Inquilino', date: '18/11/2026', description: 'Pequena fuga de água identificada por baixo do lava-loiça.', provider: 'AquaFix', estimate: 4500, priority: 'Média',
    timeline: [['18 Nov', 'Inquilino comunicou a ocorrência'], ['18 Nov', 'HomeTrack registou a ocorrência'], ['19 Nov', 'Prestador AquaFix seleccionado'], ['19 Nov', 'Orçamento de 4.500 MT recebido'], ['20 Nov', 'Intervenção agendada']] },
  { id: 'o2', title: 'Ar condicionado do quarto não arrefece', property: 'polana', status: 0, reportedBy: 'Inquilino', date: '20/11/2026', description: 'O aparelho liga, mas não arrefece o quarto principal.', provider: null, estimate: null, priority: 'Baixa',
    timeline: [['20 Nov', 'Inquilino comunicou a ocorrência'], ['20 Nov', 'HomeTrack registou a ocorrência']] },
  { id: 'o3', title: 'Torneira do lavatório com fuga', property: 'sommerschield', status: 2, reportedBy: 'Inspecção', date: '10/11/2026', description: 'Fuga contínua na torneira do lavatório da casa de banho.', provider: 'AquaFix', estimate: 4500, priority: 'Média',
    timeline: [['10 Nov', 'Ocorrência registada pela HomeTrack'], ['10 Nov', 'Prestador AquaFix seleccionado'], ['11 Nov', 'Orçamento de 4.500 MT aprovado'], ['12 Nov', 'Reparação concluída e verificada']] },
];

export const initialProviders: Record<string, Provider> = {
  AquaFix: { specialty: 'Canalização', rating: '4,8', jobs: 12, response: '2 horas', history: [['12/11/2026', 'Torneira do lavatório', '5/5'], ['28/09/2026', 'Autoclismo', '5/5'], ['03/08/2026', 'Fuga no esquentador', '4/5']] },
  'Maputo Locks': { specialty: 'Serralharia', rating: '4,6', jobs: 7, response: '3 horas', history: [['04/10/2026', 'Fechadura da entrada', '5/5'], ['14/07/2026', 'Portão da garagem', '4/5']] },
  CleanMaputo: { specialty: 'Limpeza', rating: '4,7', jobs: 21, response: '24 horas', history: [['02/10/2026', 'Limpeza geral', '5/5'], ['15/09/2026', 'Limpeza pós-obra', '4/5']] },
  FrioTec: { specialty: 'Ar condicionado', rating: '4,5', jobs: 9, response: '4 horas', history: [['30/10/2026', 'Manutenção de ar condicionado', '5/5']] },
};

export const inspections: Inspection[] = [
  { title: 'Inspecção inicial', date: '15/06/2026', status: 'Concluída', notes: 'Imóvel em bom estado geral. Registado o estado de pintura, equipamentos e contadores no início da gestão.' },
  { title: 'Inspecção trimestral', date: '15/09/2026', status: 'Concluída', notes: 'Identificada pequena infiltração junto à janela da cozinha. Acompanhamento recomendado.', flagged: 'Infiltrações' },
  { title: 'Próxima inspecção', date: '15/01/2027', status: 'Agendada', notes: '' },
];
export const checklist = ['Paredes e pintura', 'Canalização', 'Instalação eléctrica', 'Portas e janelas', 'Equipamentos', 'Infiltrações', 'Estado geral'];

export const documents: [string, string, string][] = [
  ['Contrato de arrendamento.pdf', 'Contrato', '01/06/2026'],
  ['Relatório de inspecção.pdf', 'Inspecção', '15/09/2026'],
  ['Factura AquaFix.pdf', 'Factura', '12/11/2026'],
  ['Comprovativo de renda.pdf', 'Renda', '06/11/2026'],
];

export const activity: [string, string, string][] = [
  ['coin', 'Renda de Novembro recebida', 'Apartamento Sommerschield · 06/11/2026'],
  ['check', 'Reparação de canalização concluída', 'AquaFix · 12/11/2026'],
  ['rec', 'Nova factura adicionada', 'Factura AquaFix · 12/11/2026'],
  ['clip', 'Inspecção trimestral realizada', 'Apartamento Sommerschield · 15/09/2026'],
];

export const initialAdminProperties: AdminProperty[] = [
  ...properties.map(p => ({ name: p.name, owner: 'Carlos Nhantumbo', tenant: p.tenant, rent: p.rent, status: 'Pago' as RentStatus })),
  { name: 'Apartamento Sommerschield II', owner: 'Helena Tembe', tenant: 'Paulo Sitoe', rent: 85000, status: 'Pago' },
  { name: 'Apartamento Malhangalene', owner: 'Rui Matsinhe', tenant: 'Célia Banze', rent: 45000, status: 'Pago' },
  { name: 'Moradia Triunfo', owner: 'Fátima Chissano', tenant: 'Família Guambe', rent: 120000, status: 'Pago' },
  { name: 'Apartamento Central', owner: 'Rui Matsinhe', tenant: 'Nuno Langa', rent: 40000, status: 'Pago' },
  { name: 'Moradia Costa do Sol', owner: 'Helena Tembe', tenant: 'Marta Uamusse', rent: 95000, status: 'Pago' },
  { name: 'Apartamento Alto Maé', owner: 'Jorge Muianga', tenant: 'Tânia Novela', rent: 35000, status: 'Pendente' },
  { name: 'Apartamento Coop II', owner: 'Fátima Chissano', tenant: 'Ivo Macamo', rent: 55000, status: 'Pago' },
];
/** Ocorrências abertas noutros imóveis da carteira (fora do portal do Carlos). */
export const OTHER_OPEN_OCCURRENCES = 2;
export const UPCOMING_INSPECTIONS: [string, string, string][] = [
  ['Apartamento Sommerschield', 'Trimestral', '15/01/2027'],
  ['Apartamento Polana', 'Trimestral', '20/01/2027'],
  ['Moradia Coop', 'Trimestral', '28/01/2027'],
];
