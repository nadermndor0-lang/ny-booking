import { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import axios from 'axios';

export default function Tracking() {
  const [trackingId, setTrackingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingId) return;
    setLoading(true);
    try {
       // Placeholder for Tracking API Call
       // const { data } = await axios.get(`/api/appointments/track/${trackingId}`);
       // setResult(data.data);
       setTimeout(() => {
         setResult({ id: trackingId, status: 'PENDING', guestName: 'بن عيشة نذير', service: 'إيداع تصريح', date: '2026-05-12' });
         setLoading(false);
       }, 800);
    } catch (error) {
       console.error(error);
       setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-12 bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
      <div className="bg-emerald-50 p-6 sm:p-10 border-b border-emerald-100 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 opacity-10"><Search size={120} /></div>
        <h2 className="text-2xl font-bold text-emerald-800 relative z-10">تتبع حالة الموعد</h2>
        <p className="text-emerald-600/80 mt-2 text-sm relative z-10">
          استخدم رقم التتبع الذي حصلت عليه لمعرفة هل تم قبول موعدك من طرف المفتش أو تم رفضه.
        </p>
      </div>

      <div className="p-6 sm:p-10">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input 
            type="text" 
            placeholder="أدخل رقم التتبع الخاص بك هنا..." 
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-mono text-left"
            dir="ltr"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
          />
          <button 
            type="submit" 
            disabled={loading || !trackingId}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md active:scale-95 disabled:opacity-70 flex items-center justify-center min-w-[120px]"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : "بحث وتتبع"}
          </button>
        </form>

        {/* Results Placeholders */}
        {result && !loading && (
          <div className="mt-8 p-6 bg-slate-50 rounded-xl border border-slate-200 animate-in fade-in slide-in-from-bottom-2 duration-500">
             <div className="flex justify-between items-center mb-6">
                <span className="text-sm text-slate-500">رقم التتبع: <span className="font-mono text-slate-700 font-bold">{result.id}</span></span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  result.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                  result.status === 'CONFIRMED' ? 'bg-emerald-100 text-emerald-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {result.status === 'PENDING' ? 'قيد الانتظار ⏳' : result.status === 'CONFIRMED' ? 'مقبول ✅' : 'مرفوض ❌'}
                </span>
             </div>
             <div className="space-y-3">
               <div className="flex justify-between border-b border-slate-200 pb-2">
                 <span className="text-slate-500 text-sm">صاحب الطلب</span>
                 <span className="font-medium text-slate-800">{result.guestName}</span>
               </div>
               <div className="flex justify-between border-b border-slate-200 pb-2">
                 <span className="text-slate-500 text-sm">الخدمة المطلوبة</span>
                 <span className="font-medium text-slate-800">{result.service}</span>
               </div>
               <div className="flex justify-between pb-2">
                 <span className="text-slate-500 text-sm">تاريخ الموعد</span>
                 <span className="font-medium text-slate-800" dir="ltr">{result.date}</span>
               </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
