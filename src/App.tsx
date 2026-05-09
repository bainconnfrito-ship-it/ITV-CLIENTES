import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, Search, Menu, MessageCircle, 
  CheckCircle2, AlertTriangle, XCircle, 
  CreditCard, RotateCcw, Trash2, Edit2, 
  ExternalLink, LogOut, ChevronRight, Phone,
  User as UserIcon
} from 'lucide-react';
import { 
  collection, query, onSnapshot, addDoc, 
  updateDoc, deleteDoc, doc, serverTimestamp, 
  orderBy, getDoc, setDoc 
} from 'firebase/firestore';
import { db, auth, loginWithGoogle, handleFirestoreError, OperationType } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { Customer, AppConfig, CustomerStatus } from './types';
import { cn, formatDate, getExpiryStatus, generateWhatsAppLink } from './lib/utils';
import { addMonths, format, parseISO } from 'date-fns';
import { DEFAULT_BILLING_MESSAGE, CONFIRMATION_MESSAGE, NON_PAYMENT_MESSAGE } from './constants';

import CustomerForm from './components/CustomerForm';
import Sidebar from './components/Sidebar';
import AdminLock from './components/AdminLock';

type FilterType = 'ativos' | 'vencer' | 'expirado' | 'pagar' | 'deletados';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [config, setConfig] = useState<AppConfig>({
    billingMessage: DEFAULT_BILLING_MESSAGE,
    panel1: '',
    panel2: '',
    panel3: '',
    isAdminUnlocked: false
  });
  const [activeFilter, setActiveFilter] = useState<FilterType>('ativos');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [customerModal, setCustomerModal] = useState<{ open: boolean, data?: Customer }>({ open: false });

  // Auth Listener
  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
  }, []);

  // Config Listener
  useEffect(() => {
    if (!user) return;
    const configRef = doc(db, 'settings', 'config');
    return onSnapshot(configRef, (doc) => {
      if (doc.exists()) {
        setConfig(doc.data() as AppConfig);
      } else {
        // Initial config
        setDoc(configRef, {
          billingMessage: DEFAULT_BILLING_MESSAGE,
          panel1: 'http://painel1.com',
          panel2: 'http://painel2.com',
          panel3: 'http://painel3.com',
          isAdminUnlocked: false
        }).catch(err => handleFirestoreError(err, OperationType.WRITE, 'settings/config'));
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, 'settings/config'));
  }, [user]);

  // Customers Listener
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'customers'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(d => ({ ...d.data(), id: d.id } as Customer));
      setCustomers(docs);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'customers'));
  }, [user]);

  // Filtering Logic
  const filteredCustomers = useMemo(() => {
    return customers.filter(c => {
      const searchMatch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         c.usuario.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (!searchMatch) return false;

      const expiryStatus = getExpiryStatus(c.dataExpiracao);

      if (activeFilter === 'ativos') {
        return c.status === 'active' && expiryStatus !== 'expired';
      }
      if (activeFilter === 'vencer') {
        return c.status === 'active' && expiryStatus === 'near';
      }
      if (activeFilter === 'expirado') {
        return c.status === 'active' && expiryStatus === 'expired';
      }
      if (activeFilter === 'pagar') {
        return c.status === 'to-pay';
      }
      if (activeFilter === 'deletados') {
        return c.status === 'deleted';
      }
      return true;
    });
  }, [customers, activeFilter, searchQuery]);

  const counts = useMemo(() => {
    return {
      ativos: customers.filter(c => c.status === 'active' && getExpiryStatus(c.dataExpiracao) !== 'expired').length,
      vencer: customers.filter(c => c.status === 'active' && getExpiryStatus(c.dataExpiracao) === 'near').length,
      expirado: customers.filter(c => c.status === 'active' && getExpiryStatus(c.dataExpiracao) === 'expired').length,
      pagar: customers.filter(c => c.status === 'to-pay').length,
      deletados: customers.filter(c => c.status === 'deleted').length
    };
  }, [customers]);

  const finance = useMemo(() => {
    const ativos = customers.filter(c => c.status === 'active');
    const pendentes = customers.filter(c => c.status === 'to-pay');
    
    return {
      totalAtivo: ativos.reduce((acc, c) => acc + c.valor, 0),
      totalPendente: pendentes.reduce((acc, c) => acc + c.valor, 0),
      ticketMedio: ativos.length > 0 ? ativos.reduce((acc, c) => acc + c.valor, 0) / ativos.length : 0
    };
  }, [customers]);

  // Handlers
  const handleSaveCustomer = async (data: Partial<Customer>) => {
    try {
      if (customerModal.data?.id) {
        await updateDoc(doc(db, 'customers', customerModal.data.id), {
          ...data,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'customers'), {
          ...data,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      setCustomerModal({ open: false });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'customers');
    }
  };

  const handleDeleteCustomer = async (id: string, permanent = false) => {
    try {
      if (permanent) {
        if (confirm("Deseja excluir permanentemente este cliente?")) {
          await deleteDoc(doc(db, 'customers', id));
        }
      } else {
        await updateDoc(doc(db, 'customers', id), {
          status: 'deleted',
          updatedAt: serverTimestamp()
        });
      }
    } catch (e) {
      handleFirestoreError(e, permanent ? OperationType.DELETE : OperationType.UPDATE, `customers/${id}`);
    }
  };

  const handleRestoreCustomer = async (id: string) => {
    try {
      await updateDoc(doc(db, 'customers', id), {
        status: 'active',
        updatedAt: serverTimestamp()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `customers/${id}`);
    }
  };

  const handleStatusAction = async (customer: Customer, action: 'pago' | 'nao-pago' | 'cobrar') => {
    const newExpiry = format(addMonths(new Date(), 1), 'yyyy-MM-dd');
    const newExpiryFormatted = format(addMonths(new Date(), 1), 'dd/MM/yyyy');

    let message = "";
    if (action === 'pago') {
      await updateDoc(doc(db, 'customers', customer.id!), {
        status: 'active',
        dataExpiracao: newExpiry,
        updatedAt: serverTimestamp()
      });
      message = CONFIRMATION_MESSAGE
        .replace('{nome}', customer.name)
        .replace('{valor}', customer.valor.toString())
        .replace('{servidor}', customer.servidor)
        .replace('{usuario}', customer.usuario)
        .replace('{senha}', customer.senha)
        .replace('{url}', customer.url)
        .replace('{nova_data}', newExpiryFormatted);
    } else if (action === 'nao-pago') {
      await updateDoc(doc(db, 'customers', customer.id!), {
        status: 'to-pay',
        dataExpiracao: newExpiry,
        updatedAt: serverTimestamp()
      });
      message = NON_PAYMENT_MESSAGE
        .replace('{nome}', customer.name)
        .replace('{valor}', customer.valor.toString())
        .replace('{servidor}', customer.servidor)
        .replace('{usuario}', customer.usuario)
        .replace('{senha}', customer.senha)
        .replace('{url}', customer.url)
        .replace('{nova_data}', newExpiryFormatted);
    } else if (action === 'cobrar') {
      message = config.billingMessage
        .replace('{nome}', customer.name)
        .replace('{data}', formatDate(customer.dataExpiracao))
        .replace('{valor}', customer.valor.toString())
        .replace('{mensagem_cobranca}', "Sua fatura está disponível para pagamento.");
    }

    if (customer.numeroCelular) {
      window.open(generateWhatsAppLink(customer.numeroCelular, message), '_blank');
    }
  };

  const handleUnlockApp = async () => {
    await updateDoc(doc(db, 'settings', 'config'), {
      isAdminUnlocked: true
    });
  };

  // UI Components
  if (loading) {
    return <div className="h-screen bg-black flex items-center justify-center text-white font-mono animate-pulse">CARREGANDO...</div>;
  }

  if (!user) {
    return (
      <div className="h-screen bg-black flex flex-col items-center justify-center p-6 text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl font-black text-white tracking-tighter">ITVPlayer<span className="text-blue-500">1.9.8</span></h1>
          <p className="text-gray-400 max-w-xs mx-auto text-sm uppercase tracking-widest leading-relaxed">Gerenciamento profissional de listas e clientes.</p>
        </div>
        <button 
          onClick={loginWithGoogle}
          className="bg-white text-black px-10 py-4 rounded-xl font-bold flex items-center gap-3 hover:bg-gray-200 transition-all shadow-xl shadow-white/10 active:scale-95"
        >
          <img src="https://www.gstatic.com/firebase/anonymous-scan.png" className="w-6 h-6 grayscale invert" alt="" />
          ENTRAR COM GOOGLE
        </button>
      </div>
    );
  }

  const isLocked = customers.length >= 4 && !config.isAdminUnlocked;

  return (
    <div className="min-h-screen bg-[#09090b] text-white font-sans selection:bg-blue-500/30 selection:text-blue-200 flex flex-col">
      {isLocked && <AdminLock onUnlock={handleUnlockApp} />}
      
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#09090b] border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-400 active:scale-90"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-xl font-black tracking-tight text-blue-500">
              ITVPlayer <span className="text-white opacity-80 font-bold">1.9.8</span>
            </h1>
          </div>

          <div className="flex-1 max-w-md relative group hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-blue-500 transition-colors" size={18} />
            <input 
              type="text"
              placeholder="Buscar clientes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#18181b] border border-gray-800 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-[#18181b] transition-all"
            />
          </div>

          <button 
            onClick={() => setCustomerModal({ open: true })}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg font-bold transition-all active:scale-95 shadow-lg shadow-green-600/10"
          >
            <Plus size={20} />
            <span className="hidden md:inline">NOVO CLIENTE</span>
          </button>
        </div>
      </header>

      {/* Main Stats (Filter Tabs) */}
      <div className="bg-[#09090b] px-6 pt-8 pb-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { id: 'ativos', label: 'Ativos', color: 'blue', icon: CheckCircle2, bgColor: 'bg-blue-600' },
            { id: 'vencer', label: 'A Vencer', color: 'orange', icon: AlertTriangle, bgColor: 'bg-orange-600' },
            { id: 'expirado', label: 'Expirados', color: 'red', icon: XCircle, bgColor: 'bg-red-600' },
            { id: 'pagar', label: 'A Pagar', color: 'yellow', icon: CreditCard, bgColor: 'bg-yellow-600' },
            { id: 'deletados', label: 'Lixeira', color: 'gray', icon: Trash2, bgColor: 'bg-gray-700' },
          ].map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id as FilterType)}
                className={cn(
                  "flex flex-col items-center justify-center p-4 rounded-xl transition-all active:scale-95",
                  isActive 
                    ? `${tab.bgColor} text-white shadow-xl ${tab.bgColor}/20` 
                    : "bg-[#18181b] border border-gray-800 text-gray-500 hover:bg-gray-800/50"
                )}
              >
                <span className="text-2xl font-black leading-none mb-1">{counts[tab.id as keyof typeof counts]}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Painel Administrativo de Resultados */}
      <section className="px-6 py-2 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1 h-4 bg-blue-500 rounded-full"></div>
          <h2 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500">Resultado do Negócio</h2>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-[#18181b] border border-gray-800 rounded-2xl p-5 shadow-sm group hover:border-blue-500/50 transition-all">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-2">
              Faturamento Ativo <CheckCircle2 size={10} className="text-blue-500" />
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-white">R$ {finance.totalAtivo.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              <span className="text-[10px] text-blue-500 font-bold">BRUTO</span>
            </div>
          </div>
          
          <div className="bg-[#18181b] border border-gray-800 rounded-2xl p-5 shadow-sm group hover:border-yellow-500/50 transition-all">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-2">
              A Receber <CreditCard size={10} className="text-yellow-500" />
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-yellow-500">R$ {finance.totalPendente.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              <span className="text-[10px] text-gray-600 font-bold uppercase">{counts.pagar} FATURAS</span>
            </div>
          </div>

          <div className="bg-[#18181b] border border-gray-800 rounded-2xl p-5 shadow-sm group hover:border-blue-400/50 transition-all">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-2">
              Ticket Médio <AlertTriangle size={10} className="text-blue-400" />
            </p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-black text-blue-400">R$ {finance.ticketMedio.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              <span className="text-[10px] text-gray-600 font-bold uppercase">MENSAL</span>
            </div>
          </div>
        </div>
      </section>

      {/* Internal Nav & Filter Head */}
      <div className="px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 max-w-7xl mx-auto w-full">
        <h2 className="text-lg font-semibold border-b-2 border-blue-500 pb-1">Gerenciamento de Clientes</h2>
        <div className="flex gap-4">
          <a href={config.panel1} target="_blank" className="text-xs font-bold text-gray-400 hover:text-white transition-colors uppercase tracking-widest">CENTRAL</a>
          <a href={config.panel2} target="_blank" className="text-xs font-bold text-gray-400 hover:text-white transition-colors uppercase tracking-widest">WAREZ</a>
          <a href={config.panel3} target="_blank" className="text-xs font-bold text-gray-400 hover:text-white transition-colors uppercase tracking-widest">ZEUS</a>
        </div>
      </div>

      {/* Client List */}
      <main className="flex-1 overflow-y-auto px-6 py-4 max-w-7xl mx-auto w-full custom-scrollbar">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCustomers.length === 0 ? (
            <div className="col-span-full py-20 text-center">
              <div className="text-gray-600 mb-2 uppercase tracking-widest text-xs font-bold">Nenhum Registro</div>
              <p className="text-gray-500">Nenhum cliente na categoria {activeFilter.toUpperCase()}</p>
            </div>
          ) : (
            filteredCustomers.map((c) => (
              <div 
                key={c.id} 
                className="bg-[#18181b] border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-all flex flex-col"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="space-y-1">
                    <h3 className="font-bold text-lg leading-tight text-white uppercase">{c.name}</h3>
                    <p className="text-xs text-blue-400 font-mono">User: {c.usuario} / Pwd: {c.senha}</p>
                  </div>
                  <span className={cn(
                    "text-[10px] font-black px-2 py-1 rounded",
                    getExpiryStatus(c.dataExpiracao) === 'active' ? "bg-blue-500/10 text-blue-500" :
                    getExpiryStatus(c.dataExpiracao) === 'near' ? "bg-orange-500/10 text-orange-500" :
                    "bg-red-500/10 text-red-500"
                  )}>
                    {getExpiryStatus(c.dataExpiracao).toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
                  <div className="text-gray-400">Plano: <span className="text-white font-bold font-mono">R$ {c.valor.toFixed(2)}</span></div>
                  <div className="text-gray-400">Expira: <span className="text-white font-bold font-mono">{formatDate(c.dataExpiracao)}</span></div>
                  <div className="text-gray-400 col-span-2 truncate">Servidor: <span className="text-white">{c.servidor || '--'}</span></div>
                </div>

                <div className="mt-auto flex flex-wrap gap-2">
                  {c.status !== 'deleted' ? (
                    <>
                      <button 
                        onClick={() => handleStatusAction(c, 'pago')}
                        className="flex-1 bg-green-700 hover:bg-green-600 text-white text-[10px] font-bold py-2.5 rounded uppercase transition-all shadow-lg shadow-green-900/10 active:scale-95"
                      >
                        Pago
                      </button>
                      <button 
                        onClick={() => handleStatusAction(c, 'nao-pago')}
                        className="flex-1 bg-red-900 hover:bg-red-800 text-white text-[10px] font-bold py-2.5 rounded uppercase transition-all shadow-lg shadow-red-950/10 active:scale-95"
                      >
                        Não Pago
                      </button>
                      <button 
                        onClick={() => setCustomerModal({ open: true, data: c })}
                        className="px-4 bg-purple-700 hover:bg-purple-600 text-white rounded transition-all active:scale-90"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleDeleteCustomer(c.id!)}
                        className="px-4 bg-red-700 hover:bg-red-600 text-white rounded transition-all active:scale-90"
                      >
                        <Trash2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleStatusAction(c, 'cobrar')}
                        className="px-4 bg-blue-700 hover:bg-blue-600 text-white rounded transition-all active:scale-90"
                      >
                        <Phone size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => handleRestoreCustomer(c.id!)}
                        className="flex-1 bg-blue-700 hover:bg-blue-600 text-white text-[10px] font-bold py-2.5 rounded uppercase transition-all active:scale-95"
                      >
                        Restaurar
                      </button>
                      <button 
                        onClick={() => handleDeleteCustomer(c.id!, true)}
                        className="flex-1 bg-gray-700 hover:bg-gray-600 text-white text-[10px] font-bold py-2.5 rounded uppercase transition-all active:scale-95"
                      >
                        Excluir Def.
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Footer / Global Status */}
      <footer className="bg-[#09090b] border-t border-gray-800 px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex gap-4">
          <a href={config.panel1} target="_blank" className="text-[10px] font-black text-gray-500 px-4 py-2 bg-gray-900 rounded-md hover:text-white transition-colors uppercase tracking-widest border border-gray-800">Central</a>
          <a href={config.panel2} target="_blank" className="text-[10px] font-black text-gray-500 px-4 py-2 bg-gray-900 rounded-md hover:text-white transition-colors uppercase tracking-widest border border-gray-800">Warez</a>
          <a href={config.panel3} target="_blank" className="text-[10px] font-black text-gray-500 px-4 py-2 bg-gray-900 rounded-md hover:text-white transition-colors uppercase tracking-widest border border-gray-800">Zeus</a>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse ring-4 ring-green-500/20"></div>
          <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Sincronizado com Firebase</span>
          <button onClick={() => auth.signOut()} className="ml-4 text-gray-500 hover:text-red-500 transition-colors">
            <LogOut size={16} />
          </button>
        </div>
      </footer>

      {/* Overlays */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
        config={config}
        onSaveConfig={(newConfig) => {
          updateDoc(doc(db, 'settings', 'config'), { ...newConfig });
          setConfig(newConfig);
        }}
      />

      {customerModal.open && (
        <CustomerForm 
          customer={customerModal.data}
          onClose={() => setCustomerModal({ open: false })}
          onSave={handleSaveCustomer}
        />
      )}
    </div>
  );
}

