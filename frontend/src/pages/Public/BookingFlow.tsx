import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, User, HelpCircle, Calendar as CalendarIcon, Clock, MoveLeft } from 'lucide-react';
import { format, addDays } from 'date-fns';
import { arDZ } from 'date-fns/locale';
import api from '../../lib/axios';

export default function BookingFlow() {
  const [step, setStep] = useState(1);
  
  // Data
  const [services, setServices] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  
  // Selections
  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  
  // Form Data
  const [formData, setFormData] = useState({
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    notes: ''
  });

  const [bookingResult, setBookingResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Initial Fetch (Services & Initial Employees)
  useEffect(() => {
    async function loadInitialData() {
      try {
        const [servRes, empRes] = await Promise.all([
          api.get('/services'),
          api.get('/employees')
        ]);
        setServices(servRes.data.data);
        setEmployees(empRes.data.data);
      } catch (e) {
        console.error("Error loading data", e);
      }
    }
    loadInitialData();
  }, []);

  // Fetch Slots when Date/Employee changes
  useEffect(() => {
    if (selectedEmployee && selectedService && selectedDate) {
      async function loadSlots() {
        try {
          const dateStr = format(selectedDate, 'yyyy-MM-dd');
          const res = await api.get(`/employees/${selectedEmployee.id}/availability?date=${dateStr}&serviceId=${selectedService.id}`);
          setAvailableSlots(res.data.data || []);
        } catch (e) {
          console.error("Error loading slots", e);
          setAvailableSlots([]);
        }
      }
      loadSlots();
      setSelectedSlot('');
    }
  }, [selectedEmployee, selectedDate, selectedService]);

  const handleSubmitBooking = async () => {
    setLoading(true);
    try {
      const payload = {
        employeeId: selectedEmployee.id,
        serviceId: selectedService.id,
        date: format(selectedDate, 'yyyy-MM-dd'),
        time: selectedSlot,
        guestName: formData.guestName,
        guestEmail: formData.guestEmail,
        guestPhone: formData.guestPhone,
        notes: formData.notes
      };

      const res = await api.post('/appointments', payload);
      setBookingResult(res.data.data);
      setStep(5); // Success step
    } catch (e: any) {
      alert(e.response?.data?.message || 'حدث خطأ أثناء طب الموعد');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
      {/* Progress Header */}
      <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex justify-between items-center sticky top-0 z-10 hidden sm:flex">
         {[1, 2, 3, 4].map(s => (
           <div key={s} className="flex items-center gap-3">
             <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${
               step >= s ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-200 text-slate-500'
             }`}>
               {step > s ? <CheckCircle2 size={16} /> : s}
             </div>
             <span className={`text-sm font-medium ${step >= s ? 'text-emerald-800' : 'text-slate-400'}`}>
               {s === 1 ? 'الخدمة' : s === 2 ? 'المفتش والتاريخ' : s === 3 ? 'التفاصيل' : 'تأكيد'}
             </span>
             {s !== 4 && <MoveLeft size={16} className={`mx-4 ${step > s ? 'text-emerald-300' : 'text-slate-200'}`} />}
           </div>
         ))}
      </div>

      <div className="p-6 md:p-10 min-h-[500px] relative">
        {/* Step 1: Select Service */}
        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <HelpCircle className="text-emerald-500" /> ما هو موضوع زيارتك؟
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.length === 0 ? <p className="text-slate-400 col-span-2">جاري التحميل...</p> : null}
              {services.map(srv => (
                <button
                  key={srv.id}
                  onClick={() => setSelectedService(srv)}
                  className={`text-right p-5 rounded-2xl border-2 transition-all hover:-translate-y-1 ${
                    selectedService?.id === srv.id 
                    ? 'border-emerald-500 bg-emerald-50/50 shadow-emerald-500/10 shadow-lg' 
                    : 'border-slate-100 hover:border-emerald-200 bg-white hover:shadow-md'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg text-slate-800">{srv.name}</h3>
                    <div className="w-3 h-3 rounded-full mt-1.5" style={{ backgroundColor: srv.colorCode }}></div>
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed">{srv.description}</p>
                </button>
              ))}
            </div>
            
            <div className="mt-10 flex justify-end">
              <button 
                disabled={!selectedService}
                onClick={() => setStep(2)}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-bold shadow-lg transition-transform active:scale-95 flex items-center gap-2"
              >
                التالي <ChevronLeft size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Select Employee & Date */}
        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex justify-between items-center mb-6">
               <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                 <User className="text-emerald-500" /> اختيار المفتش والوقت
               </h2>
               <button onClick={() => setStep(1)} className="text-emerald-600 hover:text-emerald-800 font-medium text-sm flex items-center">
                 <ChevronRight size={16} /> العودة للاختيار
               </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Employee Selection */}
              <div>
                <h3 className="font-bold text-slate-700 mb-4 bg-slate-100 px-4 py-2 rounded-lg inline-block">1. اختر الموظف للتواصل:</h3>
                <div className="space-y-3">
                  {employees.map(emp => (
                    <div 
                      key={emp.id} 
                      onClick={() => setSelectedEmployee(emp)}
                      className={`cursor-pointer p-4 rounded-xl border-2 transition-all flex gap-4 items-center ${
                        selectedEmployee?.id === emp.id 
                        ? 'border-emerald-500 bg-emerald-50/50 shadow-md' 
                        : 'border-slate-100 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-lg">
                        {emp.firstName[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800">{emp.firstName} {emp.lastName}</h4>
                        <p className="text-xs text-slate-500">{emp.position}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Date & Time Selection */}
              <div className={!selectedEmployee ? 'opacity-30 pointer-events-none transition-opacity' : ''}>
                 <h3 className="font-bold text-slate-700 mb-4 bg-slate-100 px-4 py-2 rounded-lg inline-block">2. موعد اللقاء:</h3>
                 
                 {/* Fake Simple Calendar Strip */}
                 <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                    {[0, 1, 2, 3, 4, 5, 6].map(offset => {
                      const d = addDays(new Date(), offset);
                      // Skip Friday & Saturday
                      if (d.getDay() === 5 || d.getDay() === 6) return null;
                      
                      const isSelected = format(d, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
                      return (
                        <button
                          key={offset}
                          onClick={() => setSelectedDate(d)}
                          className={`flex-shrink-0 flex flex-col items-center justify-center w-16 h-20 rounded-xl border-2 transition-all ${
                            isSelected ? 'border-emerald-500 bg-emerald-600 text-white shadow-lg' : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:bg-emerald-50'
                          }`}
                        >
                          <span className={`text-xs mb-1 ${isSelected ? 'text-emerald-100' : 'text-slate-400'}`}>{format(d, 'EEE', { locale: arDZ })}</span>
                          <span className="text-xl font-bold">{format(d, 'dd')}</span>
                        </button>
                      );
                    })}
                 </div>

                 {/* Slots */}
                 <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 min-h-[160px]">
                   <h4 className="text-sm font-medium text-slate-500 flex items-center gap-1 mb-3"><Clock size={16} /> الأوقات المتاحة لهذا المفتش:</h4>
                   {availableSlots.length === 0 ? (
                      <p className="text-center text-slate-400 py-8 text-sm">عذراً، المفتش غير متاح أو الأوقات محجوزة بالكامل في هذا اليوم.</p>
                   ) : (
                      <div className="grid grid-cols-3 gap-2">
                         {availableSlots.map(slot => (
                           <button
                             key={slot}
                             onClick={() => setSelectedSlot(slot)}
                             className={`py-2 rounded-lg font-mono text-sm border-2 transition-all ${
                               selectedSlot === slot 
                               ? 'border-emerald-500 bg-emerald-500 text-white shadow-md font-bold' 
                               : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
                             }`}
                           >
                             {slot}
                           </button>
                         ))}
                      </div>
                   )}
                 </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end border-t border-slate-100 pt-6">
              <button 
                disabled={!selectedEmployee || !selectedSlot}
                onClick={() => setStep(3)}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-8 py-3 rounded-xl font-bold shadow-lg transition-transform active:scale-95 flex items-center gap-2"
              >
                تأكيد المفتش والوقت <ChevronLeft size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: User Details */}
        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500 max-w-2xl mx-auto">
             <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
               <div>
                  <h2 className="text-2xl font-bold text-slate-800">بيانات المواطن/المؤسسة</h2>
                  <p className="text-slate-500 text-sm mt-1">الرجاء إدخال معلوماتك الحقيقية ليتسنى للمفتش دراسة الحجز.</p>
               </div>
               <button onClick={() => setStep(2)} className="text-slate-500 hover:text-emerald-700 bg-slate-100 p-2 rounded-full">
                 <ChevronRight size={20} />
               </button>
            </div>

            <div className="space-y-5">
               <div>
                 <label className="block text-sm font-bold text-slate-700 mb-2">الاسم واللقب *</label>
                 <input 
                   type="text" 
                   required
                   value={formData.guestName}
                   onChange={e => setFormData({...formData, guestName: e.target.value})}
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-shadow" 
                   placeholder="الاسم الكامل أو اسم المؤسسة" 
                 />
               </div>
               
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-sm font-bold text-slate-700 mb-2">رقم الهاتف *</label>
                   <input 
                     type="tel" 
                     dir="ltr"
                     required
                     value={formData.guestPhone}
                     onChange={e => setFormData({...formData, guestPhone: e.target.value})}
                     className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-left focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-shadow" 
                     placeholder="05..." 
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-bold text-slate-700 mb-2">البريد الإلكتروني</label>
                   <input 
                     type="email" 
                     dir="ltr"
                     value={formData.guestEmail}
                     onChange={e => setFormData({...formData, guestEmail: e.target.value})}
                     className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-left focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-shadow" 
                     placeholder="email@example.com" 
                   />
                 </div>
               </div>

               <div>
                 <label className="block text-sm font-bold text-slate-700 mb-2">ملاحظة للمفتش (اختياري)</label>
                 <textarea 
                   rows={3}
                   value={formData.notes}
                   onChange={e => setFormData({...formData, notes: e.target.value})}
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-shadow resize-none" 
                   placeholder="أدخل رقم الملف الضريبي إذا وجد أو سبب مفصل للزيارة..."
                 ></textarea>
               </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button 
                onClick={handleSubmitBooking}
                disabled={loading || !formData.guestName || !formData.guestPhone}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-8 py-4 w-full sm:w-auto rounded-xl font-bold shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2"
              >
                {loading ? 'يتم إرسال الطلب...' : 'إرسال طلب الحجز للقبول'} <CheckCircle2 size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Success Result */}
        {step === 5 && bookingResult && (
           <div className="animate-in zoom-in-95 duration-500 flex flex-col items-center justify-center text-center py-12">
              <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-500 mb-6">
                 <CheckCircle2 size={50} />
              </div>
              <h2 className="text-3xl font-bold text-slate-800 mb-4">تم إرسال طلبك بنجاح!</h2>
              <p className="text-slate-500 max-w-md mx-auto leading-relaxed text-lg">
                لقد تم إرسال طلب الموعد إلى المفتش: <strong className="text-slate-800">{bookingResult.employee}</strong>. <br/>
                الطلب حالياً قيد المراجعة.
              </p>

              <div className="mt-8 p-6 bg-slate-50 border-2 border-dashed border-emerald-200 rounded-2xl w-full max-w-md">
                 <p className="text-sm text-slate-500 mb-2">رقم تتبع الموعد الخاص بك:</p>
                 <p className="font-mono text-2xl font-bold text-emerald-700 tracking-widest">{bookingResult.id.split('-')[0].toUpperCase()}</p>
                 <p className="text-xs text-red-500 mt-4 font-medium">* احتفظ بهذا الرقم للتحقق من قبول موعدك لاحقاً.</p>
              </div>

              <button 
                onClick={() => window.location.reload()}
                className="mt-8 text-emerald-600 hover:text-emerald-800 font-medium underline"
              >
                تقديم طلب آخر
              </button>
           </div>
        )}
      </div>
    </div>
  );
}
