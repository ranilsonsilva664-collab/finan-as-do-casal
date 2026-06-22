import { useState } from "react";
import type { SharedBill, CoupleSettings, PartnerType } from "../types";
import { brl } from "../utils/format";

interface Props {
  bills: SharedBill[];
  settings: CoupleSettings;
  currentDate: Date;
  onAdd: (name: string, amount: number, dueDay: number, responsible: PartnerType) => void;
  onTogglePaid: (billId: string, monthKey: string) => void;
  onDelete: (billId: string) => void;
}

export default function SharedBills({ bills, settings, currentDate, onAdd, onTogglePaid, onDelete }: Props) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDay, setDueDay] = useState("");
  const [responsible, setResponsible] = useState<PartnerType>("both");

  const monthKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;

  const totalBills = bills.reduce((acc, b) => acc + b.amount, 0);

  let p1Owes = 0;
  let p2Owes = 0;

  bills.forEach(b => {
    const amt = b.amount;
    if (b.responsible === "partner1") p1Owes += amt;
    else if (b.responsible === "partner2") p2Owes += amt;
    else {
      p1Owes += amt / 2;
      p2Owes += amt / 2;
    }
  });

  const handleAdd = () => {
    const n = parseFloat(amount.replace(",", "."));
    const d = parseInt(dueDay, 10);
    if (!name.trim() || isNaN(n) || isNaN(d) || d < 1 || d > 31) return;
    onAdd(name.trim(), n, d, responsible);
    setName("");
    setAmount("");
    setDueDay("");
    setResponsible("both");
  };

  return (
    <section>
      <div className="mb-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Conta do Casal</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">Despesas fixas compartilhadas</p>
      </div>

      <div className="glass rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex-1 bg-white/60 dark:bg-slate-800/60 p-3 rounded-2xl border border-white dark:border-slate-700/50">
            <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1">Total das Contas</div>
            <div className="text-lg sm:text-xl font-black text-slate-800 dark:text-slate-100">{brl(totalBills)}</div>
          </div>
          <div className="flex-1 min-w-[120px] bg-white/60 dark:bg-slate-800/60 p-3 rounded-2xl border border-white dark:border-slate-700/50">
            <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-violet-500" /> {settings.partner1Name}</div>
            <div className="text-lg sm:text-xl font-black text-violet-600 dark:text-violet-400">{brl(p1Owes)}</div>
          </div>
          <div className="flex-1 min-w-[120px] bg-white/60 dark:bg-slate-800/60 p-3 rounded-2xl border border-white dark:border-slate-700/50">
            <div className="text-[10px] uppercase tracking-wider font-bold text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-fuchsia-500" /> {settings.partner2Name}</div>
            <div className="text-lg sm:text-xl font-black text-fuchsia-600 dark:text-fuchsia-400">{brl(p2Owes)}</div>
          </div>
        </div>

        {bills.length === 0 ? (
          <div className="text-center text-sm text-slate-400 dark:text-slate-500 py-6 mb-4 bg-white/30 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
            Nenhuma conta fixa cadastrada.
          </div>
        ) : (
          <ul className="space-y-2 mb-5">
            {bills.sort((a, b) => a.dueDay - b.dueDay).map((b, i) => {
              const isPaid = b.paidMonths.includes(monthKey);
              return (
                <li key={b.id} className={`flex items-center gap-3 p-3 rounded-2xl border transition animate-fade-up ${isPaid ? "bg-emerald-50/50 border-emerald-100 dark:bg-emerald-900/20 dark:border-emerald-800" : "bg-white border-slate-100 dark:bg-slate-800 dark:border-slate-700"}`} style={{ animationDelay: `${i * 30}ms` }}>
                  <button 
                    onClick={() => onTogglePaid(b.id, monthKey)}
                    className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition ${isPaid ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-300 text-transparent"}`}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-semibold truncate ${isPaid ? "text-emerald-900 dark:text-emerald-400 line-through opacity-70" : "text-slate-800 dark:text-slate-100"}`}>
                      {b.name} 
                      <span className="ml-2 text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 px-2 py-0.5 rounded-full not-italic no-underline">
                        {b.responsible === "partner1" ? settings.partner1Name : b.responsible === "partner2" ? settings.partner2Name : "Dividido"}
                      </span>
                    </div>
                    <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Vence dia {b.dueDay}</div>
                  </div>
                  <div className={`text-sm font-bold tabular-nums ${isPaid ? "text-emerald-700 dark:text-emerald-500 opacity-70" : "text-slate-800 dark:text-slate-100"}`}>{brl(b.amount)}</div>
                  <button onClick={() => onDelete(b.id)} className="p-1.5 text-slate-300 hover:text-rose-500 transition ml-1 flex-shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex flex-wrap gap-2 items-center">
          <input type="text" placeholder="Nome (Ex: Aluguel)" value={name} onChange={e => setName(e.target.value)} className="min-w-0 w-full sm:flex-[2] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white rounded-xl px-3 py-2.5 text-sm outline-none focus:border-violet-400 transition" />
          <div className="flex gap-2 w-full sm:w-auto sm:flex-[2]">
            <input type="number" placeholder="Valor" value={amount} onChange={e => setAmount(e.target.value)} className="min-w-0 flex-[2] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white rounded-xl px-3 py-2.5 text-sm outline-none focus:border-violet-400 transition" />
            <input type="number" placeholder="Dia" value={dueDay} onChange={e => setDueDay(e.target.value)} className="min-w-0 flex-[1] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white rounded-xl px-3 py-2.5 text-sm outline-none focus:border-violet-400 text-center transition" />
          </div>
          <select value={responsible} onChange={e => setResponsible(e.target.value as PartnerType)} className="min-w-0 w-full sm:w-auto flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white rounded-xl px-3 py-2.5 text-sm outline-none focus:border-violet-400 transition">
            <option value="both">Dividir a conta</option>
            <option value="partner1">{settings.partner1Name}</option>
            <option value="partner2">{settings.partner2Name}</option>
          </select>
          <button onClick={handleAdd} disabled={!name || !amount || !dueDay} className="w-full sm:w-auto bg-slate-900 text-white rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-50 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 transition shadow-lg">
            Adicionar
          </button>
        </div>
      </div>
    </section>
  );
}
