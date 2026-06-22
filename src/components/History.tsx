import type { Transaction } from "../types";
import { brl, formatDate } from "../utils/format";
import { categoryMeta } from "./Icons";

interface Props {
  transactions: Transaction[];
  onEdit?: (tx: Transaction) => void;
}

export default function History({ transactions, onEdit }: Props) {
  const sorted = [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <section>
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Histórico</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Tudo o que vocês movimentaram</p>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          {sorted.length} {sorted.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      <div className="glass rounded-3xl p-2 sm:p-3">
        {sorted.length === 0 ? (
          <div className="text-center text-sm text-slate-400 dark:text-slate-500 py-10">
            Ainda não há movimentações. Adicione a primeira! ✨
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {sorted.slice(0, 20).map((t, i) => {
              const meta = categoryMeta[t.category];
              const isIncome = t.type === "income";
              return (
                <li
                  key={t.id}
                  onClick={() => onEdit?.(t)}
                  className={`flex items-center gap-3 px-2 sm:px-3 py-3 animate-fade-up ${onEdit ? "cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition rounded-xl" : ""}`}
                  style={{ animationDelay: `${i * 30}ms` }}
                >
                  <div className={`flex-shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center text-xl ${meta.color}`}>
                    <span>{meta.emoji}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {t.description}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {meta.label} • {formatDate(t.date)}
                    </div>
                  </div>
                  <div
                    className={`text-sm font-bold tabular-nums ${
                      isIncome ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {isIncome ? "+" : "-"} {brl(t.amount)}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
