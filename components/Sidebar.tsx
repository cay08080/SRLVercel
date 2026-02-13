
import React from 'react';
import { Power, LogOut } from 'lucide-react';
import { CATEGORIES } from '../constants';
import { CategoryId } from '../types';
import Logo from './Logo';

interface SidebarProps {
  activeTab: CategoryId;
  onTabChange: (id: CategoryId) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "ENCERRAR SESSÃO?\n\nImportante: Seu voucher de acesso será invalidado permanentemente. Para voltar ao sistema, você precisará de um novo código do RH.\n\nDeseja confirmar a saída?"
    );
    
    if (confirmLogout) {
      // Destrói a sessão local
      localStorage.removeItem('rotalog_access');
      // Redireciona e força recarregamento total para limpar estados do React
      window.location.href = window.location.origin;
    }
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r border-slate-200 h-screen sticky top-0 shrink-0 z-30 shadow-sm">
        <div className="p-8 border-b border-slate-100">
          <Logo size="md" />
        </div>

        <nav className="flex-1 p-6 space-y-2 mt-4">
          <p className="px-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.4em] mb-6">Módulos de Rota</p>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onTabChange(cat.id)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-wider transition-all group ${
                activeTab === cat.id
                  ? 'bg-blue-600 text-white shadow-xl shadow-blue-100'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className={`transition-transform duration-300 group-hover:scale-110 ${activeTab === cat.id ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'}`}>
                {cat.icon}
              </span>
              {cat.name}
              {activeTab === cat.id && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              )}
            </button>
          ))}
        </nav>

        <div className="p-8 mt-auto border-t border-slate-50">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 px-6 py-5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-red-500 hover:bg-red-50 transition-all border border-red-100/30 bg-red-50/10 group"
          >
            <Power size={20} className="group-hover:rotate-12 transition-transform" />
            Encerrar Acesso
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-200 px-3 py-5 z-[50] flex justify-around items-center shadow-[0_-10px_40px_rgba(0,0,0,0.1)]">
        {CATEGORIES.slice(0, 4).map((cat) => (
          <button
            key={cat.id}
            onClick={() => onTabChange(cat.id)}
            className={`flex flex-col items-center gap-2 min-w-[64px] transition-all ${
              activeTab === cat.id ? 'text-blue-600' : 'text-slate-400'
            }`}
          >
            <div className={`p-3 rounded-2xl transition-all ${activeTab === cat.id ? 'bg-blue-600 text-white shadow-xl scale-110' : 'bg-slate-50'}`}>
              {React.cloneElement(cat.icon as React.ReactElement, { size: 20 })}
            </div>
            <span className="text-[8px] font-black uppercase tracking-tighter">
              {cat.id === 'placa-bloco-tarugo' ? 'PBT' : cat.name}
            </span>
          </button>
        ))}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center gap-2 min-w-[64px] text-red-500"
        >
          <div className="p-3 rounded-2xl bg-red-50">
            <Power size={20} />
          </div>
          <span className="text-[8px] font-black uppercase tracking-tighter">Sair</span>
        </button>
      </nav>
    </>
  );
};

export default Sidebar;
