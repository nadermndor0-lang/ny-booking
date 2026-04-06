import { Outlet, Link } from 'react-router-dom';
import { Building2, Search } from 'lucide-react';

export default function PublicLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans rtl" dir="rtl">
      {/* Header */}
      <header className="bg-emerald-600 shadow-md border-b-4 border-emerald-500">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3 text-white hover:text-emerald-50 transition-colors">
            <Building2 size={32} strokeWidth={1.5} />
            <div>
              <h1 className="text-xl font-bold tracking-tight">المديرية العامة للضرائب</h1>
              <p className="text-xs text-emerald-100 font-medium">بوابة حجز المواعيد الرسمية | منصة Ben Aicha Nadir</p>
            </div>
          </Link>
          
          <nav className="hidden md:flex gap-6">
            <Link to="/" className="text-emerald-50 hover:text-white font-medium transition-colors">حجز موعد</Link>
            <Link to="/tracking" className="flex items-center gap-1 bg-emerald-700/50 hover:bg-emerald-700 px-4 py-2 rounded-full text-white font-medium transition-colors text-sm shadow-sm backdrop-blur-sm">
              <Search size={16} /> تتبع موعدك
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="container mx-auto px-4 py-10 min-h-[calc(100vh-160px)] flex flex-col">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 text-center text-sm border-t border-slate-800">
        الجمهورية الجزائرية الديمقراطية الشعبية - وزارة المالية &copy; {new Date().getFullYear()} <br/>
        <span className="text-emerald-500/70 text-xs">Developed by Ben Aicha Nadir</span>
      </footer>
    </div>
  );
}
