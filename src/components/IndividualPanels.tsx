import type { Transaction, CoupleSettings } from "../types";
import { brl } from "../utils/format";

interface Props {
  transactions: Transaction[];
  settings: CoupleSettings;
  onEditSalary: (p: 1 | 2) => void;
  onEditNames: () => void;
}

export default function IndividualPanels({ transactions, settings, onEditSalary, onEditNames }: Props) {
  let p1Gastos = 0;
  let p2Gastos = 0;
  let p1Extra = 0;
  let p2Extra = 0;

  transactions.forEach((t) => {
    if (t.type === "expense") {
      if (t.partner === "partner1") p1Gastos += t.amount;
      else if (t.partner === "partner2") p2Gastos += t.amount;
      else {
        // "both" or undefined -> 50/50
        p1Gastos += t.amount / 2;
        p2Gastos += t.amount / 2;
      }
    } else if (t.type === "income") {
      if (t.partner === "partner1") p1Extra += t.amount;
      else if (t.partner === "partner2") p2Extra += t.amount;
      else {
        p1Extra += t.amount / 2;
        p2Extra += t.amount / 2;
      }
    }
  });

  const p1TotalReceita = settings.partner1Salary + p1Extra;
  const p2TotalReceita = settings.partner2Salary + p2Extra;

  const p1Restante = p1TotalReceita - p1Gastos;
  const p2Restante = p2TotalReceita - p2Gastos;

  return (
    <section className="animate-fade-up">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Cantinho Individual</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Acompanhe seu saldo do mês</p>
        </div>
        <button onClick={onEditNames} className="text-xs font-semibold text-violet-600 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-full transition">
          Editar Nomes
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Pessoa 1 */}
        <div className="glass rounded-2xl p-4 ring-1 ring-violet-200/60 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-violet-400/10 to-transparent rounded-bl-full" />
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-violet-500" />
              <span className="line-clamp-1">{settings.partner1Name}</span>
            </span>
            <button onClick={() => onEditSalary(1)} className="text-[10px] text-violet-500 opacity-50 group-hover:opacity-100 transition">Editar Salário</button>
          </div>
          <div className="space-y-2 relative z-10">
            <div>
              <div className="text-[9px] uppercase font-semibold text-slate-400">Receita Total (Fixo + Extra)</div>
              <div className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">{brl(p1TotalReceita)}</div>
            </div>
            <div>
              <div className="text-[9px] uppercase font-semibold text-slate-400">Gastos do Mês</div>
              <div className="text-xs sm:text-sm font-bold text-rose-600">{brl(p1Gastos)}</div>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-700/50">
              <div className="text-[9px] uppercase font-semibold text-slate-400">Restante na Conta</div>
              <div className={`text-sm sm:text-base font-black ${p1Restante >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                {brl(p1Restante)}
              </div>
            </div>
          </div>
        </div>

        {/* Pessoa 2 */}
        <div className="glass rounded-2xl p-4 ring-1 ring-fuchsia-200/60 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-fuchsia-400/10 to-transparent rounded-bl-full" />
          <div className="flex justify-between items-start mb-3">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-fuchsia-500" />
              <span className="line-clamp-1">{settings.partner2Name}</span>
            </span>
            <button onClick={() => onEditSalary(2)} className="text-[10px] text-fuchsia-500 opacity-50 group-hover:opacity-100 transition">Editar Salário</button>
          </div>
          <div className="space-y-2 relative z-10">
            <div>
              <div className="text-[9px] uppercase font-semibold text-slate-400">Receita Total (Fixo + Extra)</div>
              <div className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">{brl(p2TotalReceita)}</div>
            </div>
            <div>
              <div className="text-[9px] uppercase font-semibold text-slate-400">Gastos do Mês</div>
              <div className="text-xs sm:text-sm font-bold text-rose-600">{brl(p2Gastos)}</div>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-700/50">
              <div className="text-[9px] uppercase font-semibold text-slate-400">Restante na Conta</div>
              <div className={`text-sm sm:text-base font-black ${p2Restante >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                {brl(p2Restante)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
