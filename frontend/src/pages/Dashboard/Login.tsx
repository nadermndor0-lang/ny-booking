import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Mail, UserCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      setLoading(true);
      try {
        const res = await api.post('/auth/login', { email, password });
        localStorage.setItem('token', res.data.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.data.user));
        toast.success('تم تسجيل الدخول بنجاح!');
        navigate('/dashboard');
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'خطأ في تسجيل الدخول. تأكد من الإيميل وكلمة السر.');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans rtl" dir="rtl">
       <div className="bg-slate-950/50 backdrop-blur-lg border border-slate-800 p-8 sm:p-12 rounded-3xl shadow-2xl w-full max-w-md transform animate-in fade-in slide-in-from-bottom-8 duration-700 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-l from-blue-500 to-emerald-500"></div>
         
         <div className="flex justify-center mb-8">
            <div className="w-20 h-20 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center shadow-inner">
               <UserCircle size={40} className="text-blue-500" />
            </div>
         </div>
         
         <div className="text-center mb-10">
           <h1 className="text-2xl font-bold text-white mb-2 tracking-wide">بوابة الموظفين والمفتشين</h1>
           <p className="text-slate-400 text-sm">سجل الدخول لإدارة مواعيد المواطنين</p>
         </div>

         <form onSubmit={handleLogin} className="space-y-5">
           <div>
             <div className="relative">
               <div className="absolute inset-y-0 right-0 pl-3 pr-4 flex items-center pointer-events-none text-slate-500">
                 <Mail size={18} />
               </div>
               <input
                 type="email"
                 required
                 value={email}
                 onChange={e => setEmail(e.target.value)}
                 className="block w-full pl-3 pr-12 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-mono text-left"
                 placeholder="name@dgi.dz"
                 dir="ltr"
               />
             </div>
           </div>

           <div>
             <div className="relative">
               <div className="absolute inset-y-0 right-0 pl-3 pr-4 flex items-center pointer-events-none text-slate-500">
                 <KeyRound size={18} />
               </div>
               <input
                 type="password"
                 required
                 value={password}
                 onChange={e => setPassword(e.target.value)}
                 className="block w-full pl-3 pr-12 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-left"
                 placeholder="••••••••"
                 dir="ltr"
               />
             </div>
           </div>

           <button
             type="submit"
             disabled={loading}
             className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500 transition-colors mt-8 disabled:opacity-50"
           >
             {loading ? <Loader2 size={18} className="animate-spin" /> : 'تسجيل الدخول'}
           </button>
         </form>

         <p className="mt-8 text-center text-xs text-slate-600">
           نظام مواعيد مديرية الضرائب - منصة Ben Aicha Nadir
         </p>
       </div>
    </div>
  );
}
