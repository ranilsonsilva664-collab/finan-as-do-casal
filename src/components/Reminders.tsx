import type { SharedBill, CoupleSettings } from "../types";
import { brl } from "../utils/format";

interface Props {
  bills: SharedBill[];
  settings: CoupleSettings;
}

export default function Reminders({ bills, settings }: Props) {
  const now = new Date();
  const currentDay = now.getDate();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const alerts: string[] = [];

  bills.forEach(b => {
    if (b.paidMonths.includes(currentMonthKey)) return; // Already paid
    const diff = b.dueDay - currentDay;
    if (diff === 0) {
      alerts.push(`A conta "${b.name}" (${brl(b.amount)}) vence hoje!`);
    } else if (diff > 0 && diff <= 3) {
      alerts.push(`A conta "${b.name}" vence em ${diff} ${diff === 1 ? 'dia' : 'dias'} (Dia ${b.dueDay}).`);
    } else if (diff < 0) {
      alerts.push(`Atenção: A conta "${b.name}" venceu no dia ${b.dueDay} e está atrasada!`);
    }
  });

  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const daysLeft = daysInMonth - currentDay;
  if (daysLeft <= 5 && daysLeft > 0) {
    alerts.push(`Faltam ${daysLeft} dias para fechar o mês! Força na meta de economia de ${brl(settings.monthlyGoal)}!`);
  }

  if (alerts.length === 0) return null;

  return (
    <div className="space-y-2 mb-6">
      {alerts.map((alert, i) => (
        <div key={i} className="flex items-center gap-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200/60 dark:border-amber-700/50 rounded-xl p-3 animate-fade-up shadow-sm" style={{ animationDelay: `${i * 100}ms` }}>
          <div className="text-amber-500 flex-shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <div className="text-sm font-medium text-amber-900 dark:text-amber-200 leading-tight">{alert}</div>
        </div>
      ))}
    </div>
  );
}
