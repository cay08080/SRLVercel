
import React, { useState, useEffect } from 'react';
import { ShieldAlert, KeyRound, Clock, Lock, X, AlertTriangle } from 'lucide-react';
import AdminPanel from './AdminPanel';
import Logo from './Logo';

interface VoucherGuardProps {
  children: React.ReactNode;
}

const VoucherGuard: React.FC<VoucherGuardProps> = ({ children }) => {
  const [voucherCode, setVoucherCode] = useState('');
  const [error, setError] = useState('');
  const [isValid, setIsValid] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string>('');
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminError, setAdminError] = useState('');

  useEffect(() => {
    checkVoucher();
    const interval = setInterval(checkVoucher, 10000); // Check expiry every 10s
    return () => clearInterval(interval);
  }, []);

  const checkVoucher = () => {
    try {
      const saved = localStorage.getItem('rotalog_access');
      if (saved) {
        const data = JSON.parse(saved);
        const now = Date.now();
        if (now < data.expiresAt) {
          setIsValid(true);
          const remaining = data.expiresAt - now;
          const hours = Math.floor(remaining / (1000 * 60 * 60));
          const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
          setTimeLeft(`${hours}h ${minutes}m`);
        } else {
          // Time expired - clear session
          localStorage.removeItem('rotalog_access');
          setIsValid(false);
        }
      }
    } catch (e) {
      console.error("Error checking voucher session:", e);
      localStorage.removeItem('rotalog_access');
    }
  };

  const handleVoucherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const adminVouchers = JSON.parse(localStorage.getItem('admin_vouchers') || '[]');
    const detailedVouchers = JSON.parse(localStorage.getItem('admin_vouchers_detailed') || '[]');
    const codeToValidate = voucherCode.trim().toUpperCase();

    if (adminVouchers.includes(codeToValidate)) {
      // 1. BURN ON USE: Remove from the master database immediately
      const updatedList = adminVouchers.filter((c: string) => c !== codeToValidate);
      const updatedDetailed = detailedVouchers.filter((v: any) => v.code !== codeToValidate);

      localStorage.setItem('admin_vouchers', JSON.stringify(updatedList));
      localStorage.setItem('admin_vouchers_detailed', JSON.stringify(updatedDetailed));

      // 2. Create local session
      const expiry = Date.now() + (6 * 60 * 60 * 1000); 
      localStorage.setItem('rotalog_access', JSON.stringify({ 
        expiresAt: expiry,
        activatedCode: codeToValidate 
      }));

      // 3. Sync UI
      window.dispatchEvent(new Event('srl_data_update'));
      setIsValid(true);
      setError('');
    } else {
      setError('Código inválido, já utilizado ou expirado.');
      // Shake effect on error
      const input = document.getElementById('voucher-input');
      input?.classList.add('animate-shake');
      setTimeout(() => input?.classList.remove('animate-shake'), 500);
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUser === '123456' && adminPass === '123456') {
      setIsAdmin(true);
      setShowAdminLogin(false);
      setAdminError('');
      setAdminUser('');
      setAdminPass('');
    } else {
      setAdminError('Acesso negado.');
    }
  };

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-8">
        <div className="max-w-7xl mx-auto">
          <AdminPanel onBack={() => setIsAdmin(false)} />
        </div>
      </div>
    );
  }

  if (!isValid) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-slate-900/5 rounded-full blur-[120px]"></div>

        <button 
          onClick={() => setShowAdminLogin(true)}
          className="absolute top-6 right-6 flex items-center gap-2 px-4 py-2 bg-white/50 hover:bg-white text-slate-400 hover:text-slate-900 rounded-xl border border-slate-200 text-[10px] font-black uppercase tracking-[0.2em] transition-all backdrop-blur-md z-20"
        >
          <Lock size={12} /> Painel Administrativo
        </button>

        <div className="max-w-md w-full bg-white rounded-[3rem] shadow-2xl p-10 border border-slate-200 relative z-10 animate-in fade-in zoom-in duration-700">
          <div className="flex flex-col items-center text-center mb-12">
            <Logo size="lg" className="mb-8" />
            <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Acesso Rápido</h1>
            <p className="text-slate-400 mt-3 font-bold uppercase tracking-[0.3em] text-[10px]">Utilize o voucher impresso pelo RH</p>
          </div>

          <form onSubmit={handleVoucherSubmit} className="space-y-8">
            <div className="relative group">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-3 ml-2">Identificação do Voucher</label>
              <div className="relative">
                <KeyRound className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={24} />
                <input 
                  id="voucher-input"
                  type="text" 
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                  placeholder="DIGITE O CÓDIGO"
                  className="w-full pl-16 pr-6 py-6 rounded-[2rem] border-2 border-slate-100 bg-slate-50 focus:bg-white focus:ring-[12px] focus:ring-blue-600/5 focus:border-blue-600 outline-none transition-all font-black tracking-[0.4em] text-center text-2xl text-slate-900"
                  required
                />
              </div>
            </div>
            
            {error && (
              <div className="flex items-center gap-3 text-red-600 text-[10px] font-black bg-red-50 p-5 rounded-2xl border border-red-100 uppercase tracking-wider animate-shake">
                <ShieldAlert size={20} className="shrink-0" />
                {error}
              </div>
            )}
            
            <button 
              type="submit"
              className="w-full bg-slate-900 hover:bg-blue-600 text-white font-black uppercase tracking-[0.2em] py-6 rounded-[2rem] shadow-2xl shadow-slate-200 transition-all active:scale-[0.98] flex items-center justify-center gap-4 group"
            >
              Autenticar Acesso
              <div className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center group-hover:bg-white/20 transition-colors">
                <Clock size={16} />
              </div>
            </button>
            
            <div className="bg-amber-50 border border-amber-100 p-6 rounded-[2rem] flex gap-4 items-start">
              <AlertTriangle className="text-amber-600 shrink-0" size={20} />
              <p className="text-[10px] text-amber-800 font-bold uppercase leading-relaxed tracking-wide">
                Importante: Este código é de uso único. Se você finalizar a sessão ou o tempo expirar, precisará solicitar um novo voucher.
              </p>
            </div>
          </form>

          <div className="mt-12 text-center">
            <p className="text-[9px] text-slate-300 uppercase tracking-[0.5em] font-black">SRL • Logística &copy; 2025</p>
          </div>
        </div>

        {showAdminLogin && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-10 shadow-2xl border border-slate-200 relative">
              <button onClick={() => setShowAdminLogin(false)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-950 p-2"><X size={28} /></button>
              <div className="text-center mb-10">
                <div className="w-20 h-20 bg-slate-900 text-white rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
                  <Lock size={32} />
                </div>
                <h3 className="text-xl font-black text-slate-900 uppercase">Acesso Restrito</h3>
                <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-2">Área Administrativa SRL</p>
              </div>
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <input 
                  type="text" 
                  placeholder="USUÁRIO"
                  value={adminUser}
                  onChange={e => setAdminUser(e.target.value)}
                  className="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-600/10 focus:border-blue-600 transition-all font-bold uppercase text-xs tracking-widest"
                  required
                />
                <input 
                  type="password" 
                  placeholder="SENHA"
                  value={adminPass}
                  onChange={e => setAdminPass(e.target.value)}
                  className="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-blue-600/10 focus:border-blue-600 transition-all font-bold uppercase text-xs tracking-widest"
                  required
                />
                {adminError && <p className="text-[10px] text-red-500 font-black bg-red-50 p-3 rounded-xl border border-red-100 text-center uppercase">{adminError}</p>}
                <button type="submit" className="w-full py-5 bg-blue-600 text-white font-black uppercase tracking-[0.2em] text-xs rounded-2xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-100">
                  Entrar no Painel
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="fixed top-6 right-6 z-[60] pointer-events-none sm:pointer-events-auto">
        <div className="bg-slate-900/90 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] border border-slate-700 backdrop-blur-md">
          <Clock size={16} className="text-blue-400" />
          Expira em: <span className="text-blue-400">{timeLeft}</span>
        </div>
      </div>
      {children}
    </>
  );
};

export default VoucherGuard;
