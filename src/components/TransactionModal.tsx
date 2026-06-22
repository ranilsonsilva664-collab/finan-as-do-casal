import { useEffect, useState } from "react";
import type { Category, TxType, PartnerType, CoupleSettings } from "../types";
import { categoryMeta, CloseIcon, expenseCategories, incomeCategories } from "./Icons";

interface Props {
  open: boolean;
  type: TxType;
  editingTx?: import("../types").Transaction | null;
  settings: CoupleSettings;
  selectedDate: Date;
  onClose: () => void;
  onSave: (data: { description: string; amount: number; category: Category; partner: PartnerType; date: string; isFixed: boolean; installments: number }) => void;
  onDelete?: () => void;
}

export default function TransactionModal({ open, type, editingTx, settings, selectedDate, onClose, onSave, onDelete }: Props) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>(type === "income" ? "salary" : "food");
  const [partner, setPartner] = useState<PartnerType>("both");
  const [date, setDate] = useState("");
  const [repeatMode, setRepeatMode] = useState<"none" | "fixed" | "installments">("none");
  const [installments, setInstallments] = useState("");

  useEffect(() => {
    if (open) {
      if (editingTx) {
        setDescription(editingTx.description);
        setAmount(String(editingTx.amount));
        setCategory(editingTx.category);
        setPartner(editingTx.partner || "both");
        setDate(editingTx.date.split("T")[0]);
        if (editingTx.isFixed) setRepeatMode("fixed");
        else if (editingTx.installments && editingTx.installments > 1) {
          setRepeatMode("installments");
          setInstallments(String(editingTx.installments));
        } else setRepeatMode("none");
      } else {
        setDescription("");
        setAmount("");
        setCategory(type === "income" ? "salary" : "food");
        setPartner("both");
        setRepeatMode("none");
        setInstallments("");
        
        const now = new Date();
        if (now.getMonth() === selectedDate.getMonth() && now.getFullYear() === selectedDate.getFullYear()) {
          const localISO = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split("T")[0];
          setDate(localISO);
        } else {
          setDate(`${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-01`);
        }
      }
    }
  }, [open, type, editingTx, selectedDate]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const cats = type === "income" ? incomeCategories : expenseCategories;
  const isIncome = type === "income";

  const handleSave = () => {
    const n = parseFloat(amount.replace(",", "."));
    if (!description.trim() || isNaN(n) || n <= 0 || !date) return;
    
    let isFixed = false;
    let inst = 0;
    if (repeatMode === "fixed") isFixed = true;
    if (repeatMode === "installments") {
      inst = parseInt(installments, 10);
      if (isNaN(inst) || inst < 2) {
        alert("Digite um número de parcelas válido (maior que 1).");
        return;
      }
    }
    
    onSave({ description: description.trim(), amount: n, category, partner, date, isFixed, installments: inst });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-up" />
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-md bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl animate-scale-in flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className={`p-5 text-white relative overflow-hidden ${isIncome ? "bg-gradient-to-br from-emerald-500 to-green-600" : "bg-gradient-to-br from-rose-500 to-pink-600"}`}>
          <div className="absolute -right-10 -top-10 w-32 h-32 rounded-full bg-white/15 blur-2xl" />
          <div className="relative flex items-start justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-white/85">
                {isIncome ? "Nova receita" : "Nova despesa"}
              </div>
              <h3 className="text-xl font-bold mt-1">
                {isIncome ? "Adicionar dinheiro 💚" : "Registrar gasto 💸"}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="rounded-full bg-white/20 hover:bg-white/30 transition p-2"
              aria-label="fechar"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          <Field label="Descrição">
            <input
              autoFocus
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={isIncome ? "Ex: Salário, Freela..." : "Ex: Mercado, Aluguel..."}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-200 transition"
            />
          </Field>

          <Field label={repeatMode === "installments" ? "Valor da Parcela" : "Valor"}>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-sm font-semibold">R$</span>
              <input
                type="number"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white pl-10 pr-4 py-3 text-lg font-bold tabular-nums outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-200 transition"
              />
            </div>
          </Field>

          <Field label="Data">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-200 transition"
            />
          </Field>

          <Field label={isIncome ? "Quem recebeu?" : "Quem pagou?"}>
            <div className="grid grid-cols-3 gap-2">
              <PartnerBtn 
                label={settings.partner1Name} 
                active={partner === "partner1"} 
                onClick={() => setPartner("partner1")} 
              />
              <PartnerBtn 
                label="Nós dois" 
                active={partner === "both"} 
                onClick={() => setPartner("both")} 
              />
              <PartnerBtn 
                label={settings.partner2Name} 
                active={partner === "partner2"} 
                onClick={() => setPartner("partner2")} 
              />
            </div>
          </Field>

          <Field label="Categoria">
            <div className="grid grid-cols-3 gap-2">
              {cats.map((c) => {
                const meta = categoryMeta[c];
                const active = category === c;
                return (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={`rounded-xl border px-2 py-2.5 text-xs font-semibold flex flex-col items-center gap-1 transition ${
                      active
                        ? "border-transparent bg-gradient-to-br from-violet-500 to-pink-500 text-white shadow-md shadow-violet-500/30"
                        : "border-slate-200 bg-white hover:border-violet-300 text-slate-600 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-violet-400"
                    }`}
                  >
                    <span className="text-lg">{meta.emoji}</span>
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Repetição">
            <div className="grid grid-cols-3 gap-2">
              <button 
                onClick={() => setRepeatMode("none")} 
                className={`py-2 px-2 text-xs font-semibold rounded-xl border-2 transition ${repeatMode === "none" ? "border-violet-500 bg-violet-50 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300" : "border-slate-100 bg-white text-slate-500 hover:border-slate-200 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:border-slate-600"}`}
              >
                Não repetir
              </button>
              <button 
                onClick={() => setRepeatMode("fixed")} 
                className={`py-2 px-2 text-xs font-semibold rounded-xl border-2 transition ${repeatMode === "fixed" ? "border-violet-500 bg-violet-50 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300" : "border-slate-100 bg-white text-slate-500 hover:border-slate-200 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:border-slate-600"}`}
              >
                Fixo (Sempre)
              </button>
              <button 
                onClick={() => setRepeatMode("installments")} 
                className={`py-2 px-2 text-xs font-semibold rounded-xl border-2 transition ${repeatMode === "installments" ? "border-violet-500 bg-violet-50 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300" : "border-slate-100 bg-white text-slate-500 hover:border-slate-200 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:border-slate-600"}`}
              >
                Parcelado
              </button>
            </div>
          </Field>

          {repeatMode === "installments" && (
            <Field label="Número de Parcelas">
              <input
                type="number"
                value={installments}
                onChange={(e) => setInstallments(e.target.value)}
                placeholder="Ex: 12"
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-200 transition"
              />
            </Field>
          )}

          {editingTx && onDelete ? (
            <div className="grid grid-cols-2 gap-3 mt-2">
              <button
                onClick={onDelete}
                className="w-full rounded-2xl py-3.5 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:hover:bg-rose-900/40 text-sm font-bold transition"
              >
                Excluir
              </button>
              <button
                onClick={handleSave}
                disabled={!description.trim() || !amount}
                className={`w-full rounded-2xl py-3.5 text-white text-sm font-bold shadow-lg transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${
                  isIncome
                    ? "bg-gradient-to-br from-emerald-500 to-green-600 shadow-emerald-500/30"
                    : "bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-500/30"
                }`}
              >
                Salvar
              </button>
            </div>
          ) : (
            <button
              onClick={handleSave}
              disabled={!description.trim() || !amount}
              className={`w-full rounded-2xl py-3.5 text-white text-sm font-bold shadow-lg transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${
                isIncome
                  ? "bg-gradient-to-br from-emerald-500 to-green-600 shadow-emerald-500/30 hover:shadow-emerald-500/50"
                  : "bg-gradient-to-br from-rose-500 to-pink-600 shadow-rose-500/30 hover:shadow-rose-500/50"
              }`}
            >
              Salvar {isIncome ? "receita" : "despesa"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
        {label}
      </span>
      {children}
    </label>
  );
}

function PartnerBtn({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl border px-1 py-2.5 text-[11px] font-bold text-center transition ${
        active
          ? "border-transparent bg-slate-800 text-white dark:bg-violet-600"
          : "border-slate-200 bg-white hover:border-slate-300 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-600"
      }`}
    >
      <span className="line-clamp-1">{label}</span>
    </button>
  );
}
