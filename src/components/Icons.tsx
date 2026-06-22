import type { Category } from "../types";

export const categoryMeta: Record<Category, { label: string; emoji: string; color: string }> = {
  salary:    { label: "Salário",   emoji: "💼", color: "bg-emerald-100 text-emerald-700" },
  freelance: { label: "Freelance", emoji: "💻", color: "bg-teal-100 text-teal-700" },
  gift:      { label: "Presente",  emoji: "🎁", color: "bg-pink-100 text-pink-700" },
  food:      { label: "Comida",    emoji: "🍽️", color: "bg-orange-100 text-orange-700" },
  home:      { label: "Casa",      emoji: "🏡", color: "bg-amber-100 text-amber-700" },
  transport: { label: "Transporte",emoji: "🚌", color: "bg-blue-100 text-blue-700" },
  leisure:   { label: "Lazer",     emoji: "🎬", color: "bg-fuchsia-100 text-fuchsia-700" },
  health:    { label: "Saúde",     emoji: "💊", color: "bg-rose-100 text-rose-700" },
  shopping:  { label: "Compras",   emoji: "🛍️", color: "bg-purple-100 text-purple-700" },
  other:     { label: "Outros",    emoji: "✨", color: "bg-slate-100 text-slate-700" },
};

export const incomeCategories: Category[] = ["salary", "freelance", "gift", "other"];
export const expenseCategories: Category[] = ["food", "home", "transport", "leisure", "health", "shopping", "other"];

export const PlusIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className={className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const MinusIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className={className}>
    <path d="M5 12h14" />
  </svg>
);

export const CloseIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className={className}>
    <path d="M6 6l12 12M6 18L18 6" />
  </svg>
);

export const HeartIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className}>
    <defs>
      <linearGradient id="heartGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#EC4899" />
        <stop offset="100%" stopColor="#7C3AED" />
      </linearGradient>
    </defs>
    <path
      d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3 4.5 6.6 4.5c2 0 3.6 1.1 4.4 2.6.2.4.8.4 1 0 .8-1.5 2.4-2.6 4.4-2.6 3.6 0 5.7 3.8 4.2 7.3C19.5 16.4 12 21 12 21z"
      fill="url(#heartGrad)"
    />
  </svg>
);

export const ArrowUpIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

export const ArrowDownIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 5v14M19 12l-7 7-7-7" />
  </svg>
);

export const TargetIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
  </svg>
);

export const WalletIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 7a2 2 0 012-2h12a2 2 0 012 2v2H5a2 2 0 01-2-2z" />
    <path d="M3 9v8a2 2 0 002 2h14a2 2 0 002-2v-6H7a2 2 0 01-2-2" />
    <circle cx="17" cy="14" r="1.2" fill="currentColor" />
  </svg>
);

export const PiggyIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 12a7 7 0 017-7h2a7 7 0 016.7 5h1.3v4h-1.5l-1.2 2 .7 2h-3l-.7-1.3a7 7 0 01-2 .3H11l-1 2H7l-.6-2.2A7 7 0 014 12z" />
    <circle cx="15" cy="11" r="1" fill="currentColor" />
  </svg>
);
