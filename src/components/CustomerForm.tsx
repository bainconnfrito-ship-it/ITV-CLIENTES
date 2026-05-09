import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, Smartphone, User, Lock, DollarSign, Globe, Calendar, Server } from 'lucide-react';
import { Customer } from '../types';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

interface CustomerFormProps {
  customer?: Customer;
  onClose: () => void;
  onSave: (data: Partial<Customer>) => void;
}

export default function CustomerForm({ customer, onClose, onSave }: CustomerFormProps) {
  const [formData, setFormData] = useState<Partial<Customer>>(
    customer || {
      name: '',
      usuario: '',
      senha: '',
      valor: 0,
      dataExpiracao: format(new Date(), 'yyyy-MM-dd'),
      servidor: '',
      url: '',
      numeroCelular: '',
      observacoes: '',
      status: 'active',
    }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[#09090b] border border-gray-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-gray-800 flex justify-between items-center sticky top-0 bg-[#09090b]/80 backdrop-blur-md z-10">
          <h2 className="text-xl font-bold text-white tracking-tight">
            {customer ? 'Editar Cadastro' : 'Ficha de Novo Cliente'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-full transition-colors text-gray-500">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold px-1">Nome Completo</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
                <input
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#18181b] border border-gray-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Ex: João da Silva"
                />
              </div>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold px-1">Usuário</label>
              <input
                required
                value={formData.usuario}
                onChange={(e) => setFormData({ ...formData, usuario: e.target.value })}
                className="w-full bg-[#18181b] border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-blue-400 font-mono focus:border-blue-500 outline-none transition-all"
                placeholder="usuario123"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold px-1">Senha</label>
              <input
                required
                value={formData.senha}
                onChange={(e) => setFormData({ ...formData, senha: e.target.value })}
                className="w-full bg-[#18181b] border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-blue-400 font-mono focus:border-blue-500 outline-none transition-all"
                placeholder="pass****"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold px-1">Plano (R$)</label>
              <div className="relative">
                <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
                <input
                  required
                  type="number"
                  value={formData.valor}
                  onChange={(e) => setFormData({ ...formData, valor: Number(e.target.value) })}
                  className="w-full bg-[#18181b] border border-gray-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none transition-all font-mono"
                  placeholder="35.00"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold px-1">Expiração</label>
              <input
                required
                type="date"
                value={formData.dataExpiracao}
                onChange={(e) => setFormData({ ...formData, dataExpiracao: e.target.value })}
                className="w-full bg-[#18181b] border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold px-1">Servidor</label>
              <input
                value={formData.servidor}
                onChange={(e) => setFormData({ ...formData, servidor: e.target.value })}
                className="w-full bg-[#18181b] border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none transition-all"
                placeholder="Ex: Zeus Server"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold px-1">URL de Painel</label>
              <input
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                className="w-full bg-[#18181b] border border-gray-800 rounded-lg px-4 py-2.5 text-xs text-blue-500 font-mono focus:border-blue-500 outline-none transition-all"
                placeholder="http://..."
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold px-1">WhatsApp (+55...)</label>
              <div className="relative">
                <Smartphone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
                <input
                  value={formData.numeroCelular}
                  onChange={(e) => setFormData({ ...formData, numeroCelular: e.target.value })}
                  className="w-full bg-[#18181b] border border-gray-800 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:border-blue-500 outline-none transition-all"
                  placeholder="+55(85)99999-9999"
                />
              </div>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[10px] uppercase tracking-widest text-gray-400 font-bold px-1">Observações Internas</label>
              <textarea
                value={formData.observacoes}
                onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                className="w-full bg-[#18181b] border border-gray-800 rounded-lg px-4 py-2.5 text-sm text-gray-400 focus:border-blue-500 outline-none transition-all min-h-[80px] resize-none"
                placeholder="Notas sobre renovação, descontos, etc..."
              />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-800 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-gray-800/50 border border-gray-800 hover:bg-gray-800 text-gray-400 rounded-xl text-sm font-bold transition-all active:scale-95"
            >
              CANCELAR
            </button>
            <button
              type="submit"
              className="flex-2 px-6 py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-green-600/10 active:scale-95"
            >
              FINALIZAR CADASTRO
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
