import React, { useState } from 'react';
import { Lock, Phone, ArrowRight } from 'lucide-react';
import { generateWhatsAppLink } from '../lib/utils';

interface AdminLockProps {
  onUnlock: () => void;
}

export default function AdminLock({ onUnlock }: AdminLockProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleUnlock = () => {
    if (password === 'itv2026001') {
      onUnlock();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#09090b] z-[100] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-md space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="space-y-6">
          <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mx-auto border border-red-500/20 shadow-2xl shadow-red-500/10 mb-2">
            <Lock size={48} className="text-red-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-black text-white tracking-tight uppercase">Aplicativo Bloqueado</h1>
            <p className="text-gray-500 text-sm leading-relaxed max-w-[280px] mx-auto">
              Limite de cadastros gratuitos atingido. <br />
              Insira sua licença Premium para continuar.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`w-full bg-[#18181b] border-2 ${error ? 'border-red-500' : 'border-gray-800'} rounded-2xl px-6 py-5 text-white text-center text-3xl tracking-[0.8em] focus:outline-none focus:border-blue-500 transition-all placeholder:text-gray-700 placeholder:tracking-normal font-mono`}
            placeholder="SENHA"
          />
          <button
            onClick={handleUnlock}
            className="w-full bg-blue-600 hover:bg-blue-550 text-white font-black py-5 rounded-2xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-600/20 active:scale-[0.98]"
          >
            DESBLOQUEAR ACESSO <ArrowRight size={22} />
          </button>
        </div>

        <div className="pt-10 border-t border-gray-800 mt-10">
          <p className="text-gray-600 text-[10px] mb-5 uppercase font-bold tracking-[0.2em]">Entre em contato com suporte</p>
          <a
            href={generateWhatsAppLink('5585996498573', 'Olá, gostaria de solicitar a senha de acesso para o ITVPlayer.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-gray-800 text-white px-8 py-4 rounded-xl font-bold transition-all active:scale-95"
          >
            <Phone size={18} className="text-green-500" /> WhatsApp +55 85 99649-8573
          </a>
        </div>
      </div>
    </div>
  );
}
