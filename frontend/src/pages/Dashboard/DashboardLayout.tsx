import { Outlet, Link, useNavigate } from 'react-router-dom';
import { UserCircle, CalendarDays, LogOut, BellRing } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEffect, useState } from 'react';

export default function DashboardLayout() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const usr = localStorage.getItem('user');
    if (usr) {
      setUser(JSON.parse(usr));
    }
  }, []);
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('تم تسجيل الخروج');
    navigate('/dashboard/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-900 font-sans rtl text-slate-100" dir="rtl">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-950 border-l border-slate-800 shadow-2xl flex flex-col">
        <div className="p-6 border-b border-slate-800/50 bg-gradient-to-b from-blue-900/20 to-transparent">
          <div className="flex items-center gap-3 text-blue-400 font-bold text-lg">
             <UserCircle size={28} className="text-blue-500" />
             <span>بوابة الموظفين</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">نظام إدارة المواعيد DGI</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-blue-600/10 text-blue-400 hover:bg-blue-600/20 transition-all font-medium border border-blue-500/20">
            <BellRing size={20} /> الطلبات المعلقة
          </Link>
          <Link to="/dashboard/archive" className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-all font-medium">
            <CalendarDays size={20} /> الأرشيف اليومي
          </Link>
        </nav>

        <div className="p-4 border-t border-slate-800 text-center">
          <button onClick={handleLogout} className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors font-medium text-sm">
            <LogOut size={18} /> تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Main Canvas */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur flex items-center px-8 shadow-sm justify-between">
           <h2 className="text-slate-300 font-medium">مرحباً بك في لوحة تحكم التسيير</h2>
           {user && (
             <div className="flex items-center gap-2">
               <span className="text-sm text-slate-400">{user.role === 'ADMIN' ? 'المدير' : 'المفتش'}:</span>
               <span className="font-bold text-blue-400">{user.firstName} {user.lastName}</span>
             </div>
           )}
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto p-8 relative">
           <Outlet />
        </div>
      </main>
    </div>
  );
}
