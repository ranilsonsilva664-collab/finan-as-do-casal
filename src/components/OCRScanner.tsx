import { useState, useRef, useEffect } from "react";
import { createWorker, Worker } from "tesseract.js";
import type { Category, TxType } from "../types";
import { categoryMeta, CloseIcon } from "./Icons";

interface ParsedData {
  description: string;
  amount: number;
  category: Category;
  confidence: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (tx: { description: string; amount: number; category: Category; type: TxType }) => void;
}

const expenseKeywords: Record<string, Category> = {
  mercad: "food",
  supermerc: "food",
  hipermerc: "food",
  atacad: "food",
  "açougue": "food",
  padaria: "food",
  restaurante: "food",
  lanchonete: "food",
  ifood: "food",
  "uber eats": "food",
  rappi: "food",
  farmacia: "health",
  drogaria: "health",
  hospital: "health",
  clinica: "health",
  laborat: "health",
  medico: "health",
  posto: "transport",
  combust: "transport",
  gasolina: "transport",
  uber: "transport",
  "99": "transport",
  taxi: "transport",
  estacionam: "transport",
  onibus: "transport",
  cinema: "leisure",
  teatro: "leisure",
  show: "leisure",
  ingresso: "leisure",
  steam: "leisure",
  spotify: "leisure",
  netflix: "leisure",
  walmart: "shopping",
  magazine: "shopping",
  riachuelo: "shopping",
  renner: "shopping",
  centauro: "shopping",
  loja: "shopping",
  aluguel: "home",
  condominio: "home",
  luz: "home",
  agua: "home",
  telefone: "home",
  internet: "home",
  gas: "home",
};

function guessCategory(text: string): Category {
  const lower = text.toLowerCase();
  const scores: Partial<Record<Category, number>> = {};

  for (const [keyword, cat] of Object.entries(expenseKeywords)) {
    if (lower.includes(keyword)) {
      scores[cat] = (scores[cat] || 0) + 1;
    }
  }

  const sorted = Object.entries(scores).sort(([, a], [, b]) => b - a);
  return sorted.length > 0 ? (sorted[0][0] as Category) : "other";
}

function extractValues(text: string) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  // Improved regex: Handle OCR common errors like "RS" instead of "R$", and spacing
  const amountRegex = /(?:R[\$S]?\s*)?(\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2}))|(\d+[.,]\d{2})/gi;
  const amounts: Array<{ value: number; raw: string; idx: number }> = [];

  let match;
  // Use a copy of text replacing common OCR number typos for parsing amounts
  const textForNumbers = text.replace(/O/g, "0").replace(/l/g, "1").replace(/I/g, "1");

  while ((match = amountRegex.exec(textForNumbers)) !== null) {
    const raw = match[1] || match[2] || "";
    // Parse Brazilian format: 1.234,56 -> 1234.56
    let cleaned = raw.replace(/\./g, "").replace(",", ".");
    const val = parseFloat(cleaned);
    if (!isNaN(val) && val > 0 && val < 1_000_000) {
      amounts.push({ value: val, raw, idx: match.index });
    }
  }

  let bestAmount = 0;
  let confidence = 0.5;

  // Better total matching, handling OCR variations like t0tal
  const totalMatch = text.match(/t[o0]t[a4]l/i);
  const totalIdx = totalMatch ? totalMatch.index! : -1;

  if (totalIdx !== -1 && amounts.length > 0) {
    const closest = amounts.reduce((prev, curr) =>
      Math.abs(curr.idx - totalIdx) < Math.abs(prev.idx - totalIdx) ? curr : prev
    );
    bestAmount = closest.value;
    confidence = 0.85;
  } else if (amounts.length > 0) {
    bestAmount = Math.max(...amounts.map((a) => a.value));
    confidence = 0.6;
  }

  // Extract a description: first meaningful line that isn't a number
  let description = "";
  for (const line of lines.slice(0, 8)) {
    const cleaned = line.replace(/[^\w\sÀ-ÿ]/g, "").trim();
    if (cleaned.length > 3 && !/^\d+[.,]?\d*$/.test(cleaned)) {
      description = cleaned.slice(0, 60);
      break;
    }
  }
  if (!description) description = "Compra detectada";

  return { amount: bestAmount, description, confidence };
}

const preprocessImage = (file: File): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(url);

      const MAX_WIDTH = 1200;
      let width = img.width;
      let height = img.height;
      
      if (width > MAX_WIDTH) {
        height = Math.round((height * MAX_WIDTH) / width);
        width = MAX_WIDTH;
      }

      canvas.width = width;
      canvas.height = height;

      // Increase contrast and grayscale to improve text readability
      ctx.filter = "grayscale(100%) contrast(150%) brightness(110%)";
      ctx.drawImage(img, 0, 0, width, height);
      
      resolve(canvas.toDataURL("image/jpeg", 0.9));
    };
    img.onerror = () => resolve(url);
    img.src = url;
  });
};

export default function OCRScanner({ open, onClose, onSave }: Props) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "processing" | "done" | "error">("idle");
  const [progress, setProgress] = useState(0);
  const [rawText, setRawText] = useState("");
  const [parsed, setParsed] = useState<ParsedData | null>(null);

  // Editable fields
  const [editDescription, setEditDescription] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState<Category>("other");
  const [editType, setEditType] = useState<TxType>("expense");

  const fileRef = useRef<HTMLInputElement>(null);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    if (!open) {
      resetState();
    }
  }, [open]);

  const resetState = () => {
    setImagePreview(null);
    setStatus("idle");
    setProgress(0);
    setRawText("");
    setParsed(null);
    setEditDescription("");
    setEditAmount("");
    setEditCategory("other");
    setEditType("expense");
  };

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    setImagePreview(url);
    setStatus("processing");
    setProgress(0);
    setRawText("");
    setParsed(null);

    try {
      const processedImageUrl = await preprocessImage(file);

      if (!workerRef.current) {
        workerRef.current = await createWorker("por+eng", 1, {
          logger: (m) => {
            if (m.status === "recognizing text" && typeof m.progress === "number") {
              setProgress(Math.round(m.progress * 100));
            }
          },
        });
      }

      const { data } = await workerRef.current.recognize(processedImageUrl);
      setRawText(data.text);
      setProgress(100);

      const { amount, description, confidence } = extractValues(data.text);
      const category = guessCategory(data.text);

      setParsed({ description, amount, category, confidence });
      setEditDescription(description);
      setEditAmount(amount > 0 ? String(amount.toFixed(2)) : "");
      setEditCategory(category);
      setEditType("expense");
      setStatus("done");
    } catch (err) {
      console.error("OCR error:", err);
      setStatus("error");
    }
  };

  const handleSave = () => {
    const amt = parseFloat(editAmount.replace(",", "."));
    if (!editDescription.trim() || isNaN(amt) || amt <= 0) return;
    onSave({
      description: editDescription.trim(),
      amount: amt,
      category: editCategory,
      type: editType,
    });
    onClose();
  };

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const categories: Category[] = [
    "food", "home", "transport", "leisure", "health", "shopping", "other",
  ];

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-up" />
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-lg bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl shadow-2xl animate-scale-in overflow-hidden max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="p-5 text-white relative overflow-hidden bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500">
          <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-white/15 blur-2xl pointer-events-none" />
          <div className="absolute -left-6 -bottom-8 w-24 h-24 rounded-full bg-black/10 blur-xl pointer-events-none" />
          <div className="relative flex items-start justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-white/85">
                Scanner de Nota
              </div>
              <h3 className="text-xl font-bold mt-1 flex items-center gap-2">
                📷 Foto Inteligente
              </h3>
              <p className="text-xs text-white/80 mt-0.5">
                Tire uma foto e registre automaticamente
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-full bg-white/20 hover:bg-white/30 transition p-2"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Upload area */}
          {!imagePreview && status === "idle" && (
            <div className="space-y-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleCapture}
                className="hidden"
              />

              {/* Camera button */}
              <button
                onClick={() => fileRef.current?.click()}
                className="w-full border-2 border-dashed border-violet-300 rounded-3xl p-8 text-center hover:border-violet-500 hover:bg-violet-50/50 transition group"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 text-white shadow-lg shadow-violet-500/30 mb-4 group-hover:scale-110 transition">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
                    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  Tire uma foto da nota fiscal
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  Ou clique para selecionar uma imagem da galeria
                </p>
              </button>

              {/* Tips */}
              <div className="glass rounded-2xl p-4">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">📸 Dicas para melhor leitura:</p>
                <ul className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
                  <li>• Posicione a nota em superfície plana e iluminada</li>
                  <li>• Evite sombras e reflexos na foto</li>
                  <li>• Foque o valor total da compra</li>
                  <li>• O app identifica automaticamente o valor e a categoria</li>
                </ul>
              </div>
            </div>
          )}

          {/* Processing state */}
          {status === "processing" && (
            <div className="space-y-4">
              {imagePreview && (
                <div className="relative rounded-2xl overflow-hidden">
                  <img
                    src={imagePreview}
                    alt="Nota capturada"
                    className="w-full max-h-48 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                    <div className="text-white text-sm font-semibold flex items-center gap-2">
                      <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Lendo nota fiscal...
                    </div>
                  </div>
                </div>
              )}

              <div className="glass rounded-2xl p-4">
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-2">
                  <span className="font-semibold">Processando OCR</span>
                  <span className="font-bold text-violet-600">{progress}%</span>
                </div>
                <div className="h-2.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2 text-center">
                  {progress < 30
                    ? "Baixando modelo de OCR..."
                    : progress < 70
                      ? "Analisando imagem..."
                      : progress < 95
                        ? "Extraindo texto..."
                        : "Quase pronto..."}
                </p>
              </div>
            </div>
          )}

          {/* Error */}
          {status === "error" && (
            <div className="space-y-3">
              <div className="glass rounded-2xl p-6 text-center">
                <span className="text-4xl">😥</span>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-3">Não consegui ler a nota</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Tente uma foto mais nítida ou iluminação melhor</p>
              </div>
              <button
                onClick={resetState}
                className="w-full rounded-2xl bg-gradient-to-br from-violet-500 to-pink-500 text-white text-sm font-bold py-3.5 shadow-lg shadow-violet-500/30 hover:brightness-110 active:scale-[0.98] transition"
              >
                📷 Tentar Novamente
              </button>
            </div>
          )}

          {/* Result */}
          {status === "done" && parsed && (
            <div className="space-y-4 animate-fade-up">
              {/* Image preview (small) */}
              <div className="flex items-center gap-3">
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Nota"
                    className="w-14 h-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Nota lida com sucesso</p>
                  <p className="text-sm font-bold text-emerald-600 flex items-center gap-1">
                    ✅ Confiança: {Math.round(parsed.confidence * 100)}%
                  </p>
                </div>
                <button
                  onClick={resetState}
                  className="text-xs text-violet-600 font-semibold hover:underline"
                >
                  Nova foto
                </button>
              </div>

              {/* Type selector */}
              <div className="flex gap-2">
                <button
                  onClick={() => setEditType("expense")}
                  className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition ${
                    editType === "expense"
                      ? "bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-700"
                  }`}
                >
                  📉 Despesa
                </button>
                <button
                  onClick={() => setEditType("income")}
                  className={`flex-1 rounded-xl py-2.5 text-sm font-bold transition ${
                    editType === "income"
                      ? "bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-md"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-700"
                  }`}
                >
                  📈 Receita
                </button>
              </div>

              {/* Editable description */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
                  Descrição
                </label>
                <input
                  type="text"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white px-4 py-3 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-200 transition"
                />
              </div>

              {/* Editable amount */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5 block">
                  Valor detectado (R$)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-sm font-semibold">R$</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white pl-10 pr-4 py-3 text-lg font-bold tabular-nums outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-200 transition"
                  />
                </div>
              </div>

              {/* Category selector */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 block">
                  Categoria
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {categories.map((c) => {
                    const meta = categoryMeta[c];
                    const active = editCategory === c;
                    return (
                      <button
                        key={c}
                        onClick={() => setEditCategory(c)}
                        className={`rounded-xl border px-2 py-2.5 text-[11px] font-semibold flex flex-col items-center gap-1 transition ${
                          active
                            ? "border-transparent bg-gradient-to-br from-violet-500 to-pink-500 text-white shadow-md"
                            : "border-slate-200 bg-white hover:border-violet-300 text-slate-600 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-violet-400"
                        }`}
                      >
                        <span className="text-base">{meta.emoji}</span>
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Raw text (collapsible) */}
              <details className="group">
                <summary className="text-[11px] text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer transition select-none">
                  📄 Ver texto bruto detectado
                </summary>
                <div className="mt-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-[11px] text-slate-500 dark:text-slate-400 font-mono whitespace-pre-wrap max-h-32 overflow-y-auto">
                  {rawText || "(nenhum texto detectado)"}
                </div>
              </details>

              {/* Save button */}
              <button
                onClick={handleSave}
                disabled={!editDescription.trim() || !editAmount}
                className="w-full rounded-2xl py-4 bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500 text-white font-bold text-sm shadow-lg shadow-violet-500/30 hover:brightness-110 active:scale-[0.98] transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editType === "expense" ? "➖ Registrar Despesa" : "➕ Registrar Receita"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
