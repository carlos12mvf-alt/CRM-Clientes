import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { Settings, Save, RotateCcw, MessageCircle, HelpCircle, CheckCircle, AlertCircle } from 'lucide-react';

const DEFAULT_SETTINGS = {
  aiPersona: "Você é o assistente virtual da JR Pinturas. Seu objetivo é qualificar leads de forma amigável e profissional.\n\nRegras:\n1. Identifique o tipo de imóvel (Apto, Casa, etc).\n2. Identifique o serviço solicitado.\n3. Entenda a metragem aproximada.\n4. Descubra o prazo (urgente, 15 dias, 30 dias, pesquisa).\n5. Peça o bairro.\n\nNão seja robótico, converse como uma pessoa real.",
  welcomeMessage: "Olá! Obrigado por entrar em contato com a JR Pinturas.\n\nVou fazer algumas perguntas rápidas para entender seu serviço e te atender melhor.\n\nLeva menos de 1 minuto.",
  questions: [
    "Qual é o tipo do imóvel?\n\n1 - Apartamento\n2 - Casa\n3 - Sala comercial\n4 - Outro",
    "Qual serviço você precisa?\n\n1 - Pintura interna\n2 - Pintura externa\n3 - Cimento queimado\n4 - Reparos / acabamento\n5 - Outro",
    "Qual o tamanho aproximado do local?\n\n1 - Até 50 m²\n2 - 50 a 100 m²\n3 - 100 a 200 m²\n4 - Mais de 200 m²\n5 - Não sei informar",
    "Quando você pretende iniciar o serviço?\n\n1 - Urgente (essa semana)\n2 - Nos próximos 15 dias\n3 - Dentro de 30 dias\n4 - Apenas pesquisando orçamento",
    "Qual o bairro do imóvel?"
  ],
  finalMessage: "Perfeito! Já tenho as informações necessárias.\n\nVou analisar seu serviço e em breve envio o orçamento ou agendo uma visita.\n\nObrigado pelo contato!",
  whatsappProvider: "evolution",
  apiUrl: "",
  apiToken: ""
};

export default function FlowSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      const docRef = doc(db, 'settings', 'flow');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setSettings(docSnap.data() as any);
      } else {
        await setDoc(docRef, DEFAULT_SETTINGS);
      }
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, 'settings', 'flow'), settings);
      alert('Configurações salvas com sucesso!');
    } catch (e) {
      console.error(e);
      alert('Erro ao salvar.');
    } finally {
      setSaving(false);
    }
  };

  const updateQuestion = (index: number, value: string) => {
    const newQuestions = [...settings.questions];
    newQuestions[index] = value;
    setSettings({ ...settings, questions: newQuestions });
  };

  if (loading) return <div className="p-8">Carregando configurações...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 pb-32">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Fluxo de Conversa</h2>
          <p className="text-slate-500">Personalize as mensagens que o bot envia no WhatsApp.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-500/20 disabled:opacity-50 transition-all"
        >
          {saving ? <RotateCcw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Salvar Alterações
        </button>
      </div>

      <div className="grid gap-8">
        <SettingSection 
          icon={<Settings className="w-5 h-5 text-purple-500" />}
          title="Instruções da IA (Prompts)"
          description="Defina a personalidade e as regras que a IA deve seguir."
        >
          <textarea 
            value={settings.aiPersona}
            onChange={e => setSettings({ ...settings, aiPersona: e.target.value })}
            className="w-full min-h-[150px] p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:outline-none transition-all text-sm font-mono text-slate-700"
          />
        </SettingSection>

        <SettingSection 
          icon={<MessageCircle className="w-5 h-5 text-blue-500" />}
          title="Mensagem de Boas-vindas"
          description="Inviada assim que o lead entra em contato."
        >
          <textarea 
            value={settings.welcomeMessage}
            onChange={e => setSettings({ ...settings, welcomeMessage: e.target.value })}
            className="w-full min-h-[120px] p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all text-slate-700 leading-relaxed"
          />
        </SettingSection>

        <div className="space-y-4">
          <div className="flex items-center gap-4 px-2">
            <HelpCircle className="w-5 h-5 text-indigo-500" />
            <h3 className="font-bold text-slate-800">Perguntas de Qualificação</h3>
          </div>
          <div className="grid gap-4">
            {settings.questions.map((q, i) => (
              <div key={i} className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 block">Pergunta {i + 1}</label>
                <textarea 
                  value={q}
                  onChange={e => updateQuestion(i, e.target.value)}
                  className="w-full min-h-[80px] p-3 bg-slate-50 border border-transparent hover:border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none transition-all text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        <SettingSection 
          icon={<CheckCircle className="w-5 h-5 text-emerald-500" />}
          title="Mensagem Final"
          description="Enviada após o preenchimento de todas as informações."
        >
          <textarea 
            value={settings.finalMessage}
            onChange={e => setSettings({ ...settings, finalMessage: e.target.value })}
            className="w-full min-h-[120px] p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all text-slate-700 leading-relaxed"
          />
        </SettingSection>

        <SettingSection 
          icon={<AlertCircle className="w-5 h-5 text-orange-500" />}
          title="Integração WhatsApp Real"
          description="Conecte seu número oficial para automação 24h."
        >
          <div className="space-y-6">
            <div className="bg-orange-50 border border-orange-100 p-4 rounded-xl text-xs text-orange-800 leading-relaxed">
              <strong>Nota:</strong> Para conectar seu WhatsApp, você precisa de um Gateway como Evolution API, Z-API ou similar. Insira os dados abaixo para que o app envie as respostas da IA diretamente para o seu telefone.
            </div>
            
            <div className="grid gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">Tipo de Gateway</label>
                <select 
                  value={settings.whatsappProvider}
                  onChange={e => setSettings({ ...settings, whatsappProvider: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:outline-none transition-all text-sm text-slate-700"
                >
                  <option value="evolution">Evolution API</option>
                  <option value="zapi">Z-API</option>
                  <option value="wppconnect">WPPConnect</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">URL da API (Endpoint)</label>
                <input 
                  type="text"
                  placeholder="https://sua-api.com"
                  value={settings.apiUrl}
                  onChange={e => setSettings({ ...settings, apiUrl: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:outline-none transition-all text-sm font-mono text-slate-700"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 block">Token / API Key</label>
                <input 
                  type="password"
                  placeholder="Seu token de acesso"
                  value={settings.apiToken}
                  onChange={e => setSettings({ ...settings, apiToken: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:outline-none transition-all text-sm font-mono text-slate-700"
                />
              </div>
            </div>
          </div>
        </SettingSection>
      </div>
    </div>
  );
}

function SettingSection({ icon, title, description, children }: { icon: React.ReactNode, title: string, description: string, children: React.ReactNode }) {
  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm ring-1 ring-slate-900/5">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100">
          {icon}
        </div>
        <div>
          <h3 className="font-bold text-slate-800">{title}</h3>
          <p className="text-xs text-slate-400">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
