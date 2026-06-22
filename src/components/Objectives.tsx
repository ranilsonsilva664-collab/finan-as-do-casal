import { useState } from "react";
import type { Objective } from "../types";
import { PlusIcon } from "./Icons";

interface Props {
  objectives: Objective[];
  onAdd: (text: string) => void;
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

export default function Objectives({ objectives, onAdd, onToggle, onRemove }: Props) {
  const [text, setText] = useState("");

  const handleAdd = () => {
    const t = text.trim();
    if (t.length) {
      onAdd(t);
      setText("");
    }
  };

  return (
    <section>
      <div className="mb-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          🎯 Nossos Objetivos
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">Pequenas vitórias do casal</p>
      </div>

      <div className="glass rounded-3xl p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Ex: Viajar nas férias 🌴"
            className="flex-1 min-w-0 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white px-3 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-200 transition"
          />
          <button
            onClick={handleAdd}
            className="rounded-xl bg-brand-gradient text-white px-4 py-2.5 text-sm font-semibold shadow-md shadow-violet-500/30 hover:shadow-lg hover:shadow-violet-500/40 active:scale-95 transition inline-flex items-center gap-1"
          >
            <PlusIcon className="w-4 h-4" />
            Adicionar
          </button>
        </div>

        <ul className="mt-4 space-y-2">
          {objectives.length === 0 && (
            <li className="text-sm text-slate-400 dark:text-slate-500 text-center py-6">
              Nenhum objetivo ainda. Que tal sonhar juntos? 💜
            </li>
          )}
          {objectives.map((o, i) => (
            <li
              key={o.id}
              className="group flex items-center gap-3 rounded-2xl bg-white/70 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700 px-3 py-2.5 animate-fade-up"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <button
                onClick={() => onToggle(o.id)}
                className={`flex-shrink-0 w-6 h-6 rounded-md border-2 transition flex items-center justify-center ${
                  o.done
                    ? "bg-gradient-to-br from-violet-500 to-pink-500 border-transparent text-white"
                    : "border-slate-300 dark:border-slate-600 hover:border-violet-400"
                }`}
                aria-label="marcar"
              >
                {o.done && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-4 h-4">
                    <path d="M5 12l5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
              <span className={`flex-1 text-sm ${o.done ? "line-through text-slate-400 dark:text-slate-500" : "text-slate-700 dark:text-slate-200"}`}>
                {o.text}
              </span>
              <button
                onClick={() => onRemove(o.id)}
                className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition text-sm"
                aria-label="remover"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
