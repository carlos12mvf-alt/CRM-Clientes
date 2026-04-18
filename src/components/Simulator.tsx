import React, { useState, useEffect, useRef } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, doc, setDoc, updateDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { Send, Phone, MessageSquare, Check, CheckCheck, User, Bot, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

import { chatWithAI } from '../lib/gemini';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: Date;
}

export default function Simulator() {
  const [phone, setPhone] = useState('(11) 99999-9999');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'bot', text: 'Bem-vindo ao Simulador JR Pinturas! Envie qualquer mensagem para começar o fluxo.', timestamp: new Date() }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [flowSettings, setFlowSettings] = useState<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      const docRef = doc(db, 'settings', 'flow');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setFlowSettings(docSnap.data());
      }
    };
    fetchSettings();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const addMessage = (sender: 'user' | 'bot', text: string) => {
    setMessages(prev => [...prev, {
      id: Math.random().toString(36).substring(7),
      sender,
      text,
      timestamp: new Date()
    }]);
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg = input.trim();
    setInput('');
    addMessage('user', userMsg);

    const persona = flowSettings?.aiPersona || "Você é o assistente da JR Pinturas.";
    
    // Get chat history for AI
    const history = messages
      .filter(m => m.id !== '1') // skip default greeting
      .map(m => ({
        role: m.sender === 'bot' ? 'model' : 'user',
        parts: [{ text: m.text }]
      }));

    // Firestore logic
    const leadsRef = collection(db, 'leads');
    const q = query(leadsRef, where('phone', '==', phone));
    const querySnapshot = await getDocs(q);
    
    let leadId = '';
    let currentLead: any = null;

    if (querySnapshot.empty) {
      leadId = `lead_${Date.now()}`;
      currentLead = {
        phone,
        origin: 'WhatsApp',
        status: 'Novo lead',
        tags: ['Novo lead'],
        responses: {},
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };
      await setDoc(doc(db, 'leads', leadId), currentLead);
    } else {
      leadId = querySnapshot.docs[0].id;
      currentLead = querySnapshot.docs[0].data();
    }

    setIsTyping(true);
    try {
      const aiResult = await chatWithAI(userMsg, history, persona);
      
      const replyParts = aiResult.reply.split('\n\n');
      for (const part of replyParts) {
        // Simple delay between messages for realism
        if (replyParts.indexOf(part) > 0) {
          await new Promise(r => setTimeout(r, 800));
        }
        addMessage('bot', part);
      }

      // Update Lead with extracted data
      const updates: any = { 
        updatedAt: serverTimestamp(),
        responses: {
          ...currentLead.responses,
          ...aiResult.extractedData
        }
      };

      if (aiResult.extractedData.isFinished) {
        updates.status = 'Qualificado';
        const deadline = aiResult.extractedData.deadline?.toLowerCase() || '';
        const newTags = [...(currentLead.tags || [])];
        if (deadline.includes('urgente') || deadline.includes('15 dias')) {
          if (!newTags.includes('Cliente quente')) newTags.push('Cliente quente');
        } else {
          if (!newTags.includes('Cliente em orçamento')) newTags.push('Cliente em orçamento');
        }
        updates.tags = Array.from(new Set(newTags));
      }

      await updateDoc(doc(db, 'leads', leadId), updates);
    } catch (err) {
      console.error(err);
      addMessage('bot', 'Houve um erro no processamento da sua mensagem. Por favor, tente novamente.');
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#E5DDD5] relative overflow-hidden">
      {/* WhatsApp Header */}
      <div className="bg-[#075E54] text-white p-4 flex items-center justify-between shadow-md shrink-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 overflow-hidden border-2 border-white/20">
             <User className="w-6 h-6" />
          </div>
          <div>
            <input 
              value={phone} 
              onChange={e => setPhone(e.target.value)}
              className="bg-transparent border-none p-0 h-auto font-bold focus:ring-0 w-40 text-sm"
              placeholder="Digite o número..."
            />
            <p className="text-[10px] opacity-80 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              online agora
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <Phone className="w-5 h-5 opacity-70 cursor-pointer" />
          <MessageSquare className="w-5 h-5 opacity-70 cursor-pointer" />
        </div>
      </div>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-3 bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-repeat"
      >
        <div className="flex justify-center mb-6">
          <span className="bg-[#D1E4FC] text-[#5A7A98] text-[10px] uppercase font-black px-3 py-1 rounded-md shadow-sm border border-black/5">
            Criptografia de ponta a ponta
          </span>
        </div>

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "max-w-[85%] p-3 rounded-lg shadow-sm relative group mb-2",
                msg.sender === 'user' 
                  ? "bg-[#DCF8C6] ml-auto rounded-tr-none" 
                  : "bg-white mr-auto rounded-tl-none"
              )}
            >
              <p className="text-sm text-slate-800 whitespace-pre-wrap leading-tight">{msg.text}</p>
              <div className="flex items-center justify-end gap-1 mt-1">
                <span className="text-[9px] text-slate-400">
                  {msg.timestamp.getHours()}:{msg.timestamp.getMinutes().toString().padStart(2, '0')}
                </span>
                {msg.sender === 'user' && <CheckCheck className="w-3 h-3 text-blue-500" />}
              </div>
              
              {/* Message tail */}
              <div className={cn(
                "absolute top-0 w-2 h-2",
                msg.sender === 'user' 
                  ? "bg-[#DCF8C6] -right-1 [clip-path:polygon(0_0,0_100%,100%_0)]" 
                  : "bg-white -left-1 [clip-path:polygon(100%_0,100%_100%,0_0)]"
              )} />
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-1 p-2 bg-white rounded-lg w-16 ml-0"
          >
            <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:-0.3s]" />
            <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:-0.15s]" />
            <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" />
          </motion.div>
        )}
      </div>

      {/* Input Area */}
      <div className="bg-[#F0F0F0] p-3 flex items-center gap-3 shrink-0">
        <form onSubmit={handleSend} className="flex-1 flex gap-2">
          <input 
            value={input}
            onChange={e => setInput(e.target.value)}
            disabled={isTyping}
            placeholder="Digite uma mensagem..."
            className="flex-1 bg-white rounded-full px-5 py-2.5 text-sm focus:outline-none shadow-sm border-none placeholder:text-slate-400 disabled:opacity-50"
          />
          <button 
            type="submit"
            disabled={!input.trim() || isTyping}
            className="w-11 h-11 bg-[#075E54] text-white rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-md disabled:opacity-50 disabled:scale-100"
          >
            <Send className="w-5 h-5 ml-0.5" />
          </button>
        </form>
      </div>

      {/* Info Badge */}
      <div className="absolute top-20 right-4 max-w-[120px] pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity">
        <div className="bg-black/80 text-white p-2 rounded-lg text-[10px] flex items-start gap-2 backdrop-blur-sm">
          <AlertCircle className="w-4 h-4 shrink-0 text-orange-400" />
          <p>Altere o número para simular novos leads</p>
        </div>
      </div>
    </div>
  );
}
