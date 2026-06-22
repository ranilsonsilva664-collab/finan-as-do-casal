import { useEffect, useState } from "react";
import type { Dream } from "../types";
import { brl } from "../utils/format";
import { CloseIcon, PlusIcon } from "./Icons";

interface Props {
  dreams: Dream[];
  onContribute: (id: string, amount: number) => void;
  onAddDream: (dream: Omit<Dream, "id">) => void;
  onUpdateDream: (id: string, dream: Omit<Dream, "id">) => void;
  onRemoveDream: (id: string) => void;
}

const gradientOptions = [
  { label: "Roxo & Rosa", value: "from-violet-500 via-fuchsia-500 to-pink-500" },
  { label: "Rosa & Laranja", value: "from-pink-500 via-rose-500 to-orange-400" },
  { label: "Azul & Roxo", value: "from-blue-500 via-indigo-500 to-purple-500" },
  { label: "Esmeralda & Azul", value: "from-emerald-500 via-teal-500 to-blue-500" },
  { label: "Sunset Dourado", value: "from-amber-500 via-orange-500 to-rose-500" },
];

const emojiOptions = ["✈️", "🏠", "🚗", "💍", "👶", "🏖️", "💻", "🎉", "🚀", "🎓"];

export default function Dreams({ dreams, onContribute, onAddDream, onUpdateDream, onRemoveDream }: Props) {
  const [editingDream, setEditingDream] = useState<Dream | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const handleOpenEdit = (dream: Dream) => {
    setEditingDream(dream);
    setIsCreating(false);
  };

  const handleOpenCreate = () => {
    setEditingDream(null);
    setIsCreating(true);
  };

  const handleSaveModal = (data: Omit<Dream, "id">) => {
    if (isCreating) {
      onAddDream(data);
      setIsCreating(false);
    } else if (editingDream) {
      onUpdateDream(editingDream.id, data);
      setEditingDream(null);
    }
  };

  return (
    <section>
      <div className="flex items-end justify-between mb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Nossos Sonhos</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Cadastre e edite os sonhos de vocês 💫</p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="rounded-xl bg-brand-gradient text-white px-3.5 py-1.5 text-xs font-bold shadow-md shadow-violet-500/20 hover:shadow-violet-500/40 active:scale-95 transition flex items-center gap-1"
        >
          <PlusIcon className="w-3.5 h-3.5" /> Novo Sonho
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {dreams.length === 0 ? (
          <div className="glass rounded-3xl p-8 text-center text-sm text-slate-400 dark:text-slate-500">
            Nenhum sonho cadastrado. Clique em <span className="font-semibold text-violet-600 dark:text-violet-400">Novo Sonho</span> para começar! ✨
          </div>
        ) : (
          dreams.map((d, i) => (
            <DreamCard
              key={d.id}
              dream={d}
              delay={i * 60}
              onContribute={onContribute}
              onEdit={() => handleOpenEdit(d)}
            />
          ))
        )}
      </div>

      {/* Modal Edição / Criação */}
      {(isCreating || editingDream !== null) && (
        <DreamModal
          initialData={editingDream}
          isNew={isCreating}
          onClose={() => { setIsCreating(false); setEditingDream(null); }}
          onSave={handleSaveModal}
          onDelete={editingDream ? () => { onRemoveDream(editingDream.id); setEditingDream(null); } : undefined}
        />
      )}
    </section>
  );
}

function DreamCard({
  dream,
  delay,
  onContribute,
  onEdit,
}: {
  dream: Dream;
  delay: number;
  onContribute: (id: string, amount: number) => void;
  onEdit: () => void;
}) {
  const pct = dream.target > 0 ? Math.min(100, Math.round((dream.saved / dream.target) * 100)) : 100;
  const [animatedPct, setAnimatedPct] = useState(0);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setAnimatedPct(pct), 120 + delay);
    return () => clearTimeout(t);
  }, [pct, delay]);

  const handleAdd = () => {
    const n = parseFloat(value.replace(",", "."));
    if (!isNaN(n) && n > 0) {
      onContribute(dream.id, n);
      setValue("");
      setOpen(false);
    }
  };

  return (
    <div
      className={`relative overflow-hidden rounded-3xl p-5 text-white shadow-xl shadow-violet-500/10 animate-fade-up bg-gradient-to-br ${dream.gradient}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* decorative blobs */}
      <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/20 blur-2xl pointer-events-none" />
      <div className="absolute -left-8 -bottom-10 w-32 h-32 rounded-full bg-black/10 blur-2xl pointer-events-none" />

      <div className="relative flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl drop-shadow-sm">{dream.emoji}</span>
          <div>
            <h3 className="text-lg font-bold leading-tight">{dream.title}</h3>
            <p className="text-xs text-white/80">Meta {brl(dream.target)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="glass-dark rounded-full px-2.5 py-1 text-xs font-bold">
            {pct}%
          </span>
          <button
            onClick={onEdit}
            className="rounded-full bg-white/20 hover:bg-white/30 text-white p-1.5 transition active:scale-95"
            aria-label="Editar sonho"
            title="Editar Sonho"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5">
              <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4 12.5-12.5z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="relative mt-4">
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-white/85">Guardado</span>
          <span className="font-bold tabular-nums">{brl(dream.saved)}</span>
        </div>
        <div className="progress-bar mt-2 h-3 w-full overflow-hidden rounded-full bg-white/25">
          <span
            className="block h-full rounded-full bg-white/95 relative overflow-hidden"
            style={{ width: `${animatedPct}%` }}
          >
            <span className="absolute inset-0 progress-shimmer" />
          </span>
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-white/80">
          <span>Faltam {brl(Math.max(0, dream.target - dream.saved))}</span>
          <span>{pct}% concluído</span>
        </div>
      </div>

      <div className="relative mt-4">
        {!open ? (
          <button
            onClick={() => setOpen(true)}
            className="w-full rounded-xl bg-white/95 text-slate-900 text-sm font-semibold py-2.5 hover:bg-white transition active:scale-[0.98]"
          >
            + Guardar para esse sonho
          </button>
        ) : (
          <div className="flex gap-2 animate-scale-in">
            <input
              autoFocus
              type="number"
              inputMode="decimal"
              placeholder="R$ 0,00"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              className="flex-1 rounded-xl bg-white/95 text-slate-900 placeholder-slate-400 px-3 py-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-white"
            />
            <button
              onClick={handleAdd}
              className="rounded-xl bg-slate-900 text-white text-sm font-semibold px-4 hover:bg-slate-800 transition active:scale-95"
            >
              Salvar
            </button>
            <button
              onClick={() => { setOpen(false); setValue(""); }}
              className="rounded-xl bg-white/30 text-white text-sm font-semibold px-3 hover:bg-white/40 transition"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function DreamModal({
  initialData,
  isNew,
  onClose,
  onSave,
  onDelete,
}: {
  initialData: Dream | null;
  isNew: boolean;
  onClose: () => void;
  onSave: (data: Omit<Dream, "id">) => void;
  onDelete?: () => void;
}) {
  const [title, setTitle] = useState(initialData?.title || "");
  const [target, setTarget] = useState(initialData?.target ? String(initialData.target) : "");
  const [saved, setSaved] = useState(initialData?.saved !== undefined ? String(initialData.saved) : "0");
  const [emoji, setEmoji] = useState(initialData?.emoji || "✈️");
  const [gradient, setGradient] = useState(initialData?.gradient || gradientOptions[0].value);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSave = () => {
    const t = parseFloat(target.replace(",", "."));
    const s = parseFloat(saved.replace(",", ".")) || 0;
    if (!title.trim() || isNaN(t) || t <= 0) return;

    onSave({
      title: title.trim(),
      emoji,
      target: t,
      saved: s,
      gradient,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-up" />
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-md bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl animate-scale-in overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* Header */}
        <div className={`p-5 text-white relative overflow-hidden bg-gradient-to-br ${gradient}`}>
          <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-white/15 blur-2xl pointer-events-none" />
          <div className="relative flex items-start justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-white/85">
                {isNew ? "Criar sonho" : "Editar sonho"}
              </div>
              <h3 className="text-xl font-bold mt-1 flex items-center gap-2">
                <span>{emoji}</span> {title || (isNew ? "Novo Sonho do Casal" : "Sonho")}
              </h3>
            </div>
            <button onClick={onClose} className="rounded-full bg-white/20 hover:bg-white/30 transition p-2">
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
              Ícone / Emoji
            </span>
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {emojiOptions.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`flex-shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center text-xl transition ${
                    emoji === e
                      ? "bg-violet-100 dark:bg-violet-900/50 border-2 border-violet-500 shadow-sm"
                      : "bg-slate-50 border border-slate-200 hover:bg-slate-100 dark:bg-slate-900 dark:border-slate-700 dark:hover:bg-slate-800"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
              Título do Sonho
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Nossa Viagem para Paris 🗼"
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-200 transition"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
                Valor da Meta (R$)
              </span>
              <input
                type="number"
                inputMode="decimal"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="Ex: 15000"
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white px-3 py-3 text-sm font-bold tabular-nums outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-200 transition"
              />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
                Já Guardado (R$)
              </span>
              <input
                type="number"
                inputMode="decimal"
                value={saved}
                onChange={(e) => setSaved(e.target.value)}
                placeholder="Ex: 2500"
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white px-3 py-3 text-sm font-bold tabular-nums outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-200 transition"
              />
            </div>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
              Aparência do Card
            </span>
            <div className="space-y-2">
              {gradientOptions.map((g) => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setGradient(g.value)}
                  className={`w-full rounded-xl p-3 text-left text-white text-xs font-bold bg-gradient-to-r ${g.value} flex items-center justify-between transition ${
                    gradient === g.value ? "ring-2 ring-violet-600 ring-offset-2 scale-[0.98]" : "opacity-85 hover:opacity-100"
                  }`}
                >
                  <span>{g.label}</span>
                  {gradient === g.value && <span>✓ Selecionado</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex gap-3">
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="flex-shrink-0 rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900/50 dark:bg-rose-900/20 dark:text-rose-400 dark:hover:bg-rose-900/40 font-semibold px-4 py-3.5 text-sm hover:bg-rose-100 transition active:scale-95"
              >
                Excluir
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={!title.trim() || !target}
              className="flex-1 rounded-2xl py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-sm font-bold shadow-lg transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isNew ? "Criar Sonho" : "Salvar Alterações"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
