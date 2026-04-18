import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, getDoc, setDoc, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { Users, Phone, Calendar, Tag, Search, Filter, ShieldCheck, Clock, MapPin, ChevronRight, Activity } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface Lead {
  id: string;
  phone: string;
  createdAt: any;
  updatedAt: any;
  origin: string;
  status: string;
  tags: string[];
  currentStep: number;
  responses: {
    propertyType?: string;
    serviceType?: string;
    size?: string;
    deadline?: string;
    neighborhood?: string;
  };
}

export default function Dashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentView, setCurrentView] = useState<'overview' | 'contacts' | 'qualification'>('overview');

  useEffect(() => {
    const q = query(collection(db, 'leads'), orderBy('updatedAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const leadsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Lead[];
      setLeads(leadsData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.phone.includes(searchTerm) || 
      lead.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (!matchesSearch) return false;

    if (currentView === 'qualification') {
      return lead.status === 'Qualificado';
    }
    
    return true;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Novo lead': return 'bg-blue-100 text-blue-700';
      case 'Qualificado': return 'bg-emerald-100 text-emerald-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getTagColor = (tag: string) => {
    if (tag === 'Cliente quente') return 'bg-orange-100 text-orange-700 border-orange-200';
    if (tag === 'Cliente em orçamento') return 'bg-indigo-100 text-indigo-700 border-indigo-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="flex bg-[#F9FAFB] min-h-screen text-slate-900 font-sans">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6 border-bottom border-slate-100 mb-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">JR</div>
            <h1 className="font-bold text-lg tracking-tight">JR Pinturas</h1>
          </div>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Gestão de Leads</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          <button 
            onClick={() => setCurrentView('overview')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-all group",
              currentView === 'overview' ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"
            )}
          >
            <Activity className="w-5 h-5" />
            <span>Overview</span>
          </button>
          <button 
            onClick={() => setCurrentView('contacts')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-all group",
              currentView === 'contacts' ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"
            )}
          >
            <Users className="w-5 h-5 group-hover:text-blue-600" />
            <span>Contatos</span>
          </button>
          <button 
            onClick={() => setCurrentView('qualification')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-all group",
              currentView === 'qualification' ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"
            )}
          >
            <ShieldCheck className="w-5 h-5 group-hover:text-blue-600" />
            <span>Qualificação</span>
          </button>
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-blue-600 p-4 rounded-xl text-white">
            <p className="text-xs font-medium opacity-80 mb-1">Total de Leads</p>
            <p className="text-2xl font-bold">{leads.length}</p>
            <div className="mt-2 h-1 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white/60 w-[65%]" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Buscar por nome, telefone ou etiqueta..." 
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-all">
              <Filter className="w-4 h-4" />
              Filtros
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all">
              Novo Contato
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Leads List */}
          <div className="w-1/2 border-r border-slate-200 flex flex-col bg-white">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="font-bold text-slate-800">Pipeline de Leads</h2>
              <span className="text-xs font-bold text-slate-400 bg-white px-2 py-1 rounded-full border border-slate-200 shadow-sm">{filteredLeads.length} contatos</span>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex flex-col items-center justify-center p-20 gap-4 opacity-50">
                  <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm font-medium">Carregando contatos...</p>
                </div>
              ) : filteredLeads.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-20 text-center opacity-40">
                  <Users className="w-16 h-16 mb-4" />
                  <p className="text-lg font-bold">Puxa, nenhum lead por aqui.</p>
                  <p className="text-sm">Tente mudar sua busca ou use o simulador!</p>
                </div>
              ) : (
                filteredLeads.map(lead => (
                  <button
                    key={lead.id}
                    onClick={() => setSelectedLead(lead)}
                    className={cn(
                      "w-full p-5 flex flex-col gap-3 border-b border-slate-100 hover:bg-blue-50/30 transition-all group text-left",
                      selectedLead?.id === lead.id && "bg-blue-50 border-l-4 border-l-blue-600"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 group-hover:bg-white group-hover:text-blue-600 transition-colors">
                          <Phone className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{lead.phone}</p>
                          <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>
                              {lead.updatedAt?.toDate ? format(lead.updatedAt.toDate(), "d 'de' MMMM, HH:mm", { locale: ptBR }) : 'Recentemente'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className={cn("text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md shadow-sm", getStatusColor(lead.status))}>
                        {lead.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {lead.tags.map(tag => (
                        <span key={tag} className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border shadow-xs transition-transform group-hover:scale-105", getTagColor(tag))}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Lead Detail */}
          <div className="flex-1 bg-white overflow-y-auto">
            <AnimatePresence mode="wait">
              {selectedLead ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="p-8"
                >
                  <div className="flex items-center justify-between mb-8 pb-8 border-b border-slate-100">
                    <div className="flex items-center gap-6">
                      <div className="w-20 h-20 bg-blue-50 rounded-3xl flex items-center justify-center text-blue-600 border border-blue-100 shadow-inner">
                        <Users className="w-10 h-10" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-black text-slate-900 tracking-tight">{selectedLead.phone}</h3>
                        <p className="text-slate-500 font-medium">Lead vindo do <span className="text-blue-600 font-bold">{selectedLead.origin}</span></p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                       <button className="px-6 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2">
                        <Phone className="w-4 h-4 fill-current" />
                        Entrar em Contato
                       </button>
                       <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Criado em: {selectedLead.createdAt?.toDate ? format(selectedLead.createdAt.toDate(), "dd/MM/yyyy") : '-'}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-8">
                      <section>
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                          <Activity className="w-3.5 h-3.5" />
                          Informações do Serviço
                        </h4>
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 space-y-4 shadow-inner">
                          <DetailItem icon={<MapPin className="w-4 h-4" />} label="Localização" value={selectedLead.responses.neighborhood || 'Não informado'} />
                          <DetailItem icon={<ChevronRight className="w-4 h-4" />} label="Tipo de Imóvel" value={selectedLead.responses.propertyType || 'Não informado'} />
                          <DetailItem icon={<ChevronRight className="w-4 h-4" />} label="Serviço" value={selectedLead.responses.serviceType || 'Não informado'} />
                          <DetailItem icon={<ChevronRight className="w-4 h-4" />} label="Metragem" value={selectedLead.responses.size || 'Não informado'} />
                        </div>
                      </section>

                      <section>
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5" />
                          Linha do Tempo
                        </h4>
                        <div className="relative pl-6 border-l-2 border-slate-100 space-y-8 py-2">
                          <TimelineItem date="Status Atual" title={selectedLead.status} active />
                          <TimelineItem date="Origem" title={`Recebido via ${selectedLead.origin}`} />
                          <TimelineItem date="Cadastro" title="Interesse inicial captado" />
                        </div>
                      </section>
                    </div>

                    <div className="flex flex-col gap-8">
                       <section>
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                          <Tag className="w-3.5 h-3.5" />
                          Classificação
                        </h4>
                        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm ring-1 ring-slate-900/5">
                          <div className="flex flex-col gap-4">
                            <div>
                               <p className="text-xs text-slate-400 font-bold mb-1 uppercase tracking-wider">Prazo Desejado</p>
                               <div className="flex items-center gap-2">
                                <span className="text-lg font-black text-slate-800">{selectedLead.responses.deadline || 'Pendente'}</span>
                                {selectedLead.tags.includes('Cliente quente') && (
                                  <span className="bg-orange-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-sm animate-pulse">HOT</span>
                                )}
                               </div>
                            </div>
                            <div className="pt-4 border-top border-slate-50 flex flex-wrap gap-2">
                              {selectedLead.tags.map(tag => (
                                <span key={tag} className={cn("px-4 py-1.5 rounded-full text-xs font-bold border", getTagColor(tag))}>
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </section>
                      
                      <section className="mt-auto">
                        <div className="bg-slate-900 text-white p-6 rounded-3xl relative overflow-hidden group">
                           <div className="relative z-10">
                              <h5 className="font-bold text-lg mb-2">Próximos Passos</h5>
                              <p className="text-sm text-slate-400 mb-6">Este lead já foi qualificado e está pronto para receber seu orçamento detalhado.</p>
                              <button className="w-full py-3 bg-white text-slate-900 font-bold rounded-xl hover:scale-[1.02] transition-transform active:scale-95 shadow-xl shadow-white/5">
                                Gerar Orçamento
                              </button>
                           </div>
                           <Activity className="absolute -right-4 -bottom-4 w-32 h-32 text-white/5 group-hover:rotate-12 transition-transform duration-500" />
                        </div>
                      </section>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-12 text-center text-slate-400">
                   <div className="w-32 h-32 bg-slate-50 rounded-full flex items-center justify-center border-2 border-dashed border-slate-200 mb-6 group cursor-default">
                      <ChevronRight className="w-12 h-12 group-hover:translate-x-1 transition-transform" />
                   </div>
                   <h3 className="text-xl font-bold text-slate-600 mb-2">Selecione um lead</h3>
                   <p className="max-w-xs mx-auto text-sm">Escolha um contato na lista ao lado para ver os detalhes da qualificação, localização e prazos.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex items-center gap-4 group">
      <div className="w-10 h-10 bg-white rounded-xl border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-blue-500 group-hover:border-blue-100 transition-colors shadow-sm">
        {icon}
      </div>
      <div>
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{label}</p>
        <p className="font-bold text-slate-700">{value}</p>
      </div>
    </div>
  );
}

function TimelineItem({ date, title, active }: { date: string, title: string, active?: boolean }) {
  return (
    <div className="relative pl-4">
      <div className={cn(
        "absolute -left-[1.85rem] top-1.5 w-3 h-3 rounded-full border-2 border-white ring-2",
        active ? "bg-blue-600 ring-blue-100" : "bg-slate-200 ring-slate-50"
      )} />
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{date}</p>
      <p className={cn("font-bold text-sm mt-1", active ? "text-slate-800" : "text-slate-500")}>{title}</p>
    </div>
  );
}
