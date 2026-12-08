import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  initialAdminProperties, initialOccurrences, initialProviders,
  type AdminProperty, type Occurrence, type Provider,
} from './data';

export type ModalState =
  | { kind: 'provider'; name: string }
  | { kind: 'expense'; id: string }
  | { kind: 'inspection'; index: number }
  | { kind: 'document'; name: string }
  | { kind: 'payment' }
  | null;

interface Store {
  occurrences: Occurrence[];
  providers: Record<string, Provider>;
  adminProperties: AdminProperty[];
  modal: ModalState;
  toast: string;
  openModal: (m: ModalState) => void;
  closeModal: () => void;
  say: (t: string) => void;
  addOccurrence: (o: Omit<Occurrence, 'id'>) => void;
  advanceOccurrence: (id: string) => void;
  removeOccurrence: (id: string) => void;
  registerPayment: (index: number) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [occurrences, setOcc] = useState(initialOccurrences);
  const [adminProperties, setAdmin] = useState(initialAdminProperties);
  const [modal, setModal] = useState<ModalState>(null);
  const [toast, setToast] = useState('');
  const timer = useRef<number | undefined>(undefined);

  const say = useCallback((t: string) => {
    setToast(t);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(''), 2600);
  }, []);

  const addOccurrence = useCallback((o: Omit<Occurrence, 'id'>) => {
    setOcc(list => [{ ...o, id: 'o' + Date.now() }, ...list]);
  }, []);

  const advanceOccurrence = useCallback((id: string) => {
    setOcc(list => list.map(o => {
      if (o.id !== id || o.status === 2) return o;
      if (o.status === 0) {
        const step: [string, string] = o.provider
          ? ['21 Nov', `Intervenção iniciada pelo prestador ${o.provider}`]
          : ['21 Nov', 'Prestador FrioTec seleccionado; orçamento de 3.200 MT recebido'];
        return { ...o, status: 1, provider: o.provider ?? 'FrioTec', estimate: o.estimate ?? 3200, timeline: [...o.timeline, step] };
      }
      return { ...o, status: 2, timeline: [...o.timeline, ['21 Nov', 'Intervenção concluída e verificada pela HomeTrack']] };
    }));
  }, []);

  const removeOccurrence = useCallback((id: string) => {
    setOcc(list => list.filter(o => o.id !== id));
  }, []);

  const registerPayment = useCallback((index: number) => {
    setAdmin(list => list.map((p, i) => (i === index ? { ...p, status: 'Pago' } : p)));
  }, []);

  const value = useMemo<Store>(() => ({
    occurrences, providers: initialProviders, adminProperties, modal, toast,
    openModal: setModal, closeModal: () => setModal(null), say, addOccurrence, advanceOccurrence, removeOccurrence, registerPayment,
  }), [occurrences, adminProperties, modal, toast, say, addOccurrence, advanceOccurrence, removeOccurrence, registerPayment]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore fora do StoreProvider');
  return s;
}
