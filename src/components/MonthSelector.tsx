export default function MonthSelector({ 
  currentDate, 
  onChange 
}: { 
  currentDate: Date; 
  onChange: (d: Date) => void 
}) {
  const months = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", 
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const handlePrev = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    onChange(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    onChange(newDate);
  };

  return (
    <div className="flex items-center justify-between glass rounded-2xl p-1.5 px-4 shadow-sm animate-fade-up ring-1 ring-white/40">
      <button 
        onClick={handlePrev} 
        className="p-2 rounded-xl hover:bg-white/60 active:scale-95 text-slate-400 hover:text-slate-900 transition"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <div className="text-[13px] uppercase tracking-widest font-extrabold text-slate-800">
        {months[currentDate.getMonth()]} {currentDate.getFullYear()}
      </div>
      <button 
        onClick={handleNext} 
        className="p-2 rounded-xl hover:bg-white/60 active:scale-95 text-slate-400 hover:text-slate-900 transition"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
