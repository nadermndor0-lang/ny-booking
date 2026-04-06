import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Check, X, Clock, FileText, User } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/axios';

export default function AppointmentsPanel() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments');
      const data = res.data.data.filter((app: any) => app.status === 'PENDING');
      setAppointments(data);
      setLastUpdated(new Date());
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchAppointments();
    
    // Polling every 10 seconds for real data
    const timer = setInterval(() => {
       fetchAppointments();
    }, 10000); 

    return () => clearInterval(timer);
  }, []);

  const handleAction = async (id: string, action: 'CONFIRMED' | 'CANCELLED') => {
    try {
      await api.patch(`/appointments/${id}/status`, { status: action });
      setAppointments(prev => prev.filter(app => app.id !== id));
      toast.success(action === 'CONFIRMED' ? 'تم قبول الموعد وإشعار المواطن!' : 'تم رفض الموعد وإلغاؤه.', {
         style: { background: '#1e293b', color: '#fff' },
         iconTheme: { primary: action === 'CONFIRMED' ? '#10b981' : '#ef4444', secondary: '#fff' }
      });
    } catch (e) {
      toast.error('حدث خطأ أثناء تغيير الحالة');
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
       <div className="flex justify-between items-end mb-8">
         <div>
           <h1 className="text-3xl font-bold text-white mb-2">طلبات الحجز المعلقة</h1>
           <p className="text-slate-400">راجع الطلبات واقبلها أونلاين. أي تحديث سيصل للعميل تلقائياً.</p>
         </div>
         <div className="text-sm text-slate-500 flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            تحديث حي (Live) - آخر تحديث: {lastUpdated.toLocaleTimeString('ar-DZ')}
         </div>
       </div>

       {appointments.length === 0 ? (
          <div className="text-center py-20 bg-slate-800/20 rounded-2xl border border-slate-800 border-dashed">
            <Clock size={48} className="mx-auto text-slate-700 mb-4" />
            <h3 className="text-xl text-slate-400">لا توجد طلبات معلقة حالياً!</h3>
          </div>
       ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {appointments.map(app => (
              <div key={app.id} className="bg-slate-800/80 backdrop-blur border border-slate-700 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1 flex flex-col">
                 <div className="p-5 flex-1 relative">
                    <div className="absolute top-0 right-0 w-2 h-full bg-amber-500"></div>
                    <div className="flex justify-between items-start mb-4">
                       <span className="text-xs font-mono bg-slate-900 text-slate-400 px-2 py-1 rounded">ID: {app.id.substring(0,6).toUpperCase()}</span>
                       <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-1 rounded font-medium flex items-center gap-1">
                          <Clock size={12} /> معلق
                       </span>
                    </div>
                    
                    <h3 className="text-xl font-bold text-white mb-1 flex items-center gap-2"><User size={18} className="text-blue-400"/> {app.guestName}</h3>
                    <p className="text-sm text-slate-400 mb-4 font-mono" dir="ltr">{app.guestPhone}</p>
                    
                    <div className="space-y-2 text-sm bg-slate-900/50 p-3 rounded-xl border border-slate-800 mb-4">
                       <p className="flex items-center gap-2 text-slate-300">
                         <FileText size={16} className="text-emerald-500" /> 
                         <span className="font-bold">{app.service.name}</span>
                       </p>
                       <p className="flex items-center gap-2 text-slate-300">
                         <CalendarIcon size={16} className="text-blue-500" /> 
                         الوقت المقترح: <span className="font-bold bg-slate-800 px-1 rounded text-white" dir="ltr">{new Date(app.startTime).toLocaleTimeString('ar-DZ', {hour: '2-digit', minute:'2-digit'})}</span>
                       </p>
                    </div>

                    {app.notes && (
                      <div className="text-sm text-slate-400 italic bg-slate-800 p-3 rounded-lg border-l-2 border-slate-600">
                         "{app.notes}"
                      </div>
                    )}
                 </div>

                 <div className="flex border-t border-slate-700 bg-slate-900/50">
                    <button 
                      onClick={() => handleAction(app.id, 'CANCELLED')}
                      className="flex-1 py-4 flex items-center justify-center gap-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors font-medium border-l border-slate-700"
                    >
                      <X size={18} /> رفض الطلب
                    </button>
                    <button 
                      onClick={() => handleAction(app.id, 'CONFIRMED')}
                      className="flex-1 py-4 flex items-center justify-center gap-2 text-slate-400 hover:bg-emerald-500/10 hover:text-emerald-400 transition-colors font-bold"
                    >
                      <Check size={18} /> قبول الموعد
                    </button>
                 </div>
              </div>
            ))}
          </div>
       )}
    </div>
  );
}
