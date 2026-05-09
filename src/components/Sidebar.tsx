import React from 'react';
import { X, MessageSquare, Settings, LayoutGrid } from 'lucide-react';
import { AppConfig } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  config: AppConfig;
  onSaveConfig: (config: AppConfig) => void;
}

export default function Sidebar({ isOpen, onClose, config, onSaveConfig }: SidebarProps) {
  const [localConfig, setLocalConfig] = React.useState<AppConfig>(config);

  React.useEffect(() => {
    setLocalConfig(config);
  }, [config]);

  const handleChange = (field: keyof AppConfig, value: string) => {
    setLocalConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    onSaveConfig(localConfig);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex overflow-hidden">
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md transition-opacity" 
        onClick={onClose} 
      />
      <div className="relative w-full max-w-72 bg-gray-900 border-r border-gray-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-left duration-300">
        <div className="p-6 flex justify-between items-center border-b border-gray-800 bg-gray-900/50 backdrop-blur-md">
          <h2 className="text-lg font-bold text-white tracking-tight">ITV Menu</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-lg transition-colors text-gray-500">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div className="space-y-2">
            <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-widest mb-1.5 px-1">Mensagem de Cobrança</label>
            <textarea
              value={localConfig.billingMessage}
              onChange={(e) => handleChange('billingMessage', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-xs text-gray-300 focus:border-blue-500 focus:outline-none transition-all min-h-[120px] resize-none"
              placeholder="Sua mensagem personalizada de cobrança..."
            />
          </div>

          <div className="space-y-4">
            <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-widest px-1">Painéis Administrativos</label>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <span className="text-[9px] text-gray-600 uppercase font-bold px-1">Endereço Painel 1</span>
                <input
                  value={localConfig.panel1}
                  onChange={(e) => handleChange('panel1', e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-xs text-blue-400 focus:border-blue-500 focus:outline-none transition-all font-mono"
                  placeholder="http://..."
                />
              </div>
              <div className="space-y-1.5">
                <span className="text-[9px] text-gray-600 uppercase font-bold px-1">Endereço Painel 2</span>
                <input
                  value={localConfig.panel2}
                  onChange={(e) => handleChange('panel2', e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-xs text-blue-400 focus:border-blue-500 focus:outline-none transition-all font-mono"
                  placeholder="http://..."
                />
              </div>
              <div className="space-y-1.5">
                <span className="text-[9px] text-gray-600 uppercase font-bold px-1">Endereço Painel 3</span>
                <input
                  value={localConfig.panel3}
                  onChange={(e) => handleChange('panel3', e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-xs text-blue-400 focus:border-blue-500 focus:outline-none transition-all font-mono"
                  placeholder="http://..."
                />
              </div>
            </div>
          </div>

          <div className="pt-6">
            <div className="bg-blue-900/10 border border-blue-800/30 p-3 rounded-lg">
              <p className="text-[10px] text-blue-300 italic">Modo Administrador Ativo</p>
              <p className="text-[9px] text-blue-500 mt-1 uppercase font-bold">Serial: ITV-2026-PREMIUM</p>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-gray-800 bg-gray-900">
          <button
            onClick={handleSave}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg text-sm transition-all shadow-lg shadow-blue-900/20 active:scale-95"
          >
            ATUALIZAR CONFIGURAÇÕES
          </button>
        </div>
      </div>
    </div>
  );
}
