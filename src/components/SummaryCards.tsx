import { brl } from "../utils/format";
import { ArrowDownIcon, ArrowUpIcon, PiggyIcon, TargetIcon, WalletIcon } from "./Icons";

interface Props {
  income: number;
  expense: number;
  savings: number;
  goal: number;
  onEditGoal?: (newGoal: number) => void;
}

export default function SummaryCards({ income, expense, savings, goal, onEditGoal }: Props) {
  const goalPct = goal > 0 ? Math.min(100, Math.round((savings / goal) * 100)) : 0;

  const handleEditGoal = () => {
    if (!onEditGoal) return;
    const result = window.prompt("Digite o novo valor da meta mensal (apenas números):", String(goal));
    if (result !== null) {
      const n = parseFloat(result.replace(",", "."));
      if (!isNaN(n) && n > 0) {
        onEditGoal(n);
      }
    }
  };

  const items = [
    {
      label: "Receita do mês",
      value: brl(income),
      icon: <ArrowUpIcon className="w-4 h-4" />,
      tint: "from-emerald-400 to-green-500",
      ring: "ring-emerald-200/60",
      text: "text-emerald-600",
    },
    {
      label: "Despesas do mês",
      value: brl(expense),
      icon: <ArrowDownIcon className="w-4 h-4" />,
      tint: "from-rose-400 to-pink-500",
      ring: "ring-rose-200/60",
      text: "text-rose-600",
    },
    {
      label: "Economia atual",
      value: brl(savings),
      icon: <PiggyIcon className="w-4 h-4" />,
      tint: "from-violet-500 to-fuchsia-500",
      ring: "ring-violet-200/60",
      text: "text-violet-600",
    },
    {
      label: "Meta mensal",
      value: brl(goal),
      icon: <TargetIcon className="w-4 h-4" />,
      tint: "from-blue-500 to-indigo-500",
      ring: "ring-blue-200/60",
      text: "text-blue-600",
      footer: `${goalPct}% atingido`,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      {items.map((it, i) => {
        const isGoal = it.label === "Meta mensal";
        return (
          <div
            key={it.label}
            onClick={isGoal ? handleEditGoal : undefined}
            className={`glass rounded-2xl p-4 ring-1 ${it.ring} animate-fade-up ${isGoal ? "cursor-pointer hover:bg-white/50 dark:hover:bg-white/10 transition group" : ""}`}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition">
                {it.label}
                {isGoal && <span className="ml-1 opacity-50">✎</span>}
              </span>
              <span className={`inline-flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br ${it.tint} text-white shadow-md`}>
                {it.icon}
              </span>
            </div>
          <div className="mt-2 text-base sm:text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {it.value}
          </div>
          {it.footer && (
            <div className={`text-xs font-medium ${it.text} mt-1`}>{it.footer}</div>
          )}
        </div>
        );
      })}
    </div>
  );
}

export function WalletBadge() {
  return <WalletIcon className="w-4 h-4" />;
}
