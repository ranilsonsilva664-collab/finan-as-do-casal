import { brl } from "../utils/format";

interface Props {
  totalSaved: number;
  goalPct: number;
  activeObjectives: number;
}

export default function Stats({ totalSaved, goalPct, activeObjectives }: Props) {
  return (
    <section>
      <div className="mb-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Estatísticas</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">Conquistas em números</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatCard
          label="Economizado"
          value={brl(totalSaved)}
          tint="from-violet-500 to-fuchsia-500"
        />
        <StatCard
          label="Meta atingida"
          value={`${goalPct}%`}
          tint="from-pink-500 to-rose-500"
          ring
          ringPct={goalPct}
        />
        <StatCard
          label="Objetivos ativos"
          value={String(activeObjectives)}
          tint="from-blue-500 to-indigo-500"
        />
      </div>
    </section>
  );
}

function StatCard({
  label,
  value,
  tint,
  ring,
  ringPct = 0,
}: {
  label: string;
  value: string;
  tint: string;
  ring?: boolean;
  ringPct?: number;
}) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-4 text-white bg-gradient-to-br ${tint} shadow-lg shadow-violet-500/10`}>
      <div className="absolute -right-6 -top-6 w-20 h-20 rounded-full bg-white/15 blur-xl" />
      {ring ? (
        <div className="relative flex flex-col items-center">
          <RingProgress pct={ringPct} />
          <div className="text-[10px] uppercase tracking-wider font-semibold text-white/85 mt-2 text-center">
            {label}
          </div>
        </div>
      ) : (
        <div className="relative">
          <div className="text-base sm:text-lg font-bold tabular-nums leading-tight">
            {value}
          </div>
          <div className="text-[10px] uppercase tracking-wider font-semibold text-white/85 mt-1">
            {label}
          </div>
        </div>
      )}
    </div>
  );
}

function RingProgress({ pct }: { pct: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const dash = (Math.min(100, pct) / 100) * c;
  return (
    <div className="relative w-14 h-14">
      <svg viewBox="0 0 60 60" className="w-14 h-14 -rotate-90">
        <circle cx="30" cy="30" r={r} stroke="rgba(255,255,255,0.25)" strokeWidth="6" fill="none" />
        <circle
          cx="30"
          cy="30"
          r={r}
          stroke="white"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          style={{ transition: "stroke-dasharray 1.1s cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-sm font-bold">
        {pct}%
      </div>
    </div>
  );
}
