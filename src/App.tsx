import { useMemo, useState, useEffect } from "react";
import type { Transaction, Dream, Objective, TxType, CoupleSettings, SharedBill, Category } from "./types";
import { HeartIcon, MinusIcon, PlusIcon, categoryMeta } from "./components/Icons";
import SummaryCards from "./components/SummaryCards";
import Dreams from "./components/Dreams";
import Objectives from "./components/Objectives";
import History from "./components/History";
import Stats from "./components/Stats";
import Charts from "./components/Charts";
import MonthSelector from "./components/MonthSelector";
import TransactionModal from "./components/TransactionModal";
import OCRScanner from "./components/OCRScanner";
import IndividualPanels from "./components/IndividualPanels";
import SharedBills from "./components/SharedBills";
import Reminders from "./components/Reminders";

import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, query, orderBy, setDoc } from "firebase/firestore";
import { db } from "./lib/firebase";

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [objectives, setObjectives] = useState<Objective[]>([]);
  const [monthlyGoal, setMonthlyGoal] = useState<number>(3000);
  const [theme, setTheme] = useState<"light" | "dark">(
    () => (localStorage.getItem("theme") as "light" | "dark") || "light"
  );
  const [settings, setSettings] = useState<CoupleSettings>({
    partner1Name: "Pessoa 1",
    partner2Name: "Pessoa 2",
    partner1Salary: 0,
    partner2Salary: 0,
    splitRule: "50-50",
    monthlyGoal: 3000,
  });
  const [sharedBills, setSharedBills] = useState<SharedBill[]>([]);

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const qTransactions = query(collection(db, "transactions"), orderBy("date", "desc"));
    const unsubTransactions = onSnapshot(qTransactions, (snapshot) => {
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
    }, (error) => {
      alert("Erro ao carregar transações: " + error.message);
    });

    const unsubDreams = onSnapshot(collection(db, "dreams"), (snapshot) => {
      setDreams(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Dream)));
    }, (error) => {
      alert("Erro ao carregar sonhos: " + error.message);
    });

    const unsubObjectives = onSnapshot(collection(db, "objectives"), (snapshot) => {
      setObjectives(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Objective)));
    }, (error) => {
      alert("Erro ao carregar objetivos: " + error.message);
    });

    const unsubSettings = onSnapshot(doc(db, "settings", "main"), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.monthlyGoal !== undefined) setMonthlyGoal(data.monthlyGoal);
        setSettings({
          partner1Name: data.partner1Name || "Pessoa 1",
          partner2Name: data.partner2Name || "Pessoa 2",
          partner1Salary: data.partner1Salary || 0,
          partner2Salary: data.partner2Salary || 0,
          splitRule: data.splitRule || "50-50",
          monthlyGoal: data.monthlyGoal !== undefined ? data.monthlyGoal : 3000,
        });
      }
    });

    const unsubBills = onSnapshot(collection(db, "sharedBills"), (snapshot) => {
      setSharedBills(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SharedBill)));
    });

    return () => {
      unsubTransactions();
      unsubDreams();
      unsubObjectives();
      unsubSettings();
      unsubBills();
    };
  }, []);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<TxType>("income");
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const monthMatch = (iso: string) => {
    if (!iso) return false;
    const d = new Date(iso);
    return d.getMonth() === selectedDate.getMonth() && d.getFullYear() === selectedDate.getFullYear();
  };

  const currentMonthTransactions = useMemo(() => {
    const sMonth = selectedDate.getFullYear() * 12 + selectedDate.getMonth();
    
    const result: Transaction[] = [];
    transactions.forEach(t => {
      if (!t.date) return;
      const d = new Date(t.date);
      const tMonth = d.getFullYear() * 12 + d.getMonth();
      
      if (tMonth === sMonth) {
        result.push(t);
      } else if (t.isFixed && sMonth > tMonth) {
        const projectedDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), d.getDate(), 12, 0, 0);
        result.push({ ...t, date: projectedDate.toISOString() });
      }
    });
    return result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [transactions, selectedDate]);

  const monthly = useMemo(() => {
    const incomeTx = currentMonthTransactions
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const expense = currentMonthTransactions
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
      
    const totalIncome = incomeTx + (settings.partner1Salary || 0) + (settings.partner2Salary || 0);

    return { income: totalIncome, expense, savings: Math.max(0, totalIncome - expense) };
  }, [currentMonthTransactions, settings.partner1Salary, settings.partner2Salary]);

  const totalSaved = useMemo(
    () => dreams.reduce((s, d) => s + d.saved, 0),
    [dreams]
  );
  const totalTarget = useMemo(
    () => dreams.reduce((s, d) => s + d.target, 0),
    [dreams]
  );
  const goalPct = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;
  const activeObjectives = objectives.filter((o) => !o.done).length;

  const saveGoal = async (newGoal: number) => {
    await setDoc(doc(db, "settings", "main"), { monthlyGoal: newGoal }, { merge: true });
  };

  const editCoupleNames = async () => {
    const p1 = window.prompt("Nome da Pessoa 1:", settings.partner1Name);
    if (!p1) return;
    const p2 = window.prompt("Nome da Pessoa 2:", settings.partner2Name);
    if (!p2) return;
    await setDoc(doc(db, "settings", "main"), { partner1Name: p1, partner2Name: p2 }, { merge: true });
  };

  const editSalary = async (partnerNum: 1 | 2) => {
    const isP1 = partnerNum === 1;
    const currentName = isP1 ? settings.partner1Name : settings.partner2Name;
    const currentSal = isP1 ? settings.partner1Salary : settings.partner2Salary;
    
    const result = window.prompt(`Qual o salário base de ${currentName}? (Apenas números)`, String(currentSal));
    if (result !== null) {
      const cleaned = result.replace(/\./g, "").replace(",", ".");
      const n = parseFloat(cleaned);
      if (!isNaN(n)) {
        await setDoc(doc(db, "settings", "main"), { 
          [isP1 ? "partner1Salary" : "partner2Salary"]: n 
        }, { merge: true });
      } else {
        alert("Valor inválido. Digite apenas números.");
      }
    }
  };

  const openModal = (type: TxType) => {
    setEditingTx(null);
    setModalType(type);
    setModalOpen(true);
  };

  const openModalForEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setModalType(tx.type);
    setModalOpen(true);
  };

  const saveTransaction = async (data: {
    description: string;
    amount: number;
    category: Transaction["category"];
    partner: import("./types").PartnerType;
    date: string;
    isFixed: boolean;
  }) => {
    try {
      const txData = {
        type: modalType,
        description: data.description,
        amount: data.amount,
        category: data.category,
        partner: data.partner,
        date: data.date + "T12:00:00.000Z",
        isFixed: data.isFixed,
      };

      if (editingTx) {
        await updateDoc(doc(db, "transactions", editingTx.id), txData);
      } else {
        await addDoc(collection(db, "transactions"), txData);
      }
      setModalOpen(false);
      
      // Update selectedDate to match the month of the added transaction
      const txMonth = new Date(txData.date);
      if (txMonth.getMonth() !== selectedDate.getMonth() || txMonth.getFullYear() !== selectedDate.getFullYear()) {
        setSelectedDate(new Date(txMonth.getFullYear(), txMonth.getMonth(), 1));
      }
    } catch (e: any) {
      alert("Erro ao salvar: " + e.message);
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      await deleteDoc(doc(db, "transactions", id));
      setModalOpen(false);
      setEditingTx(null);
    } catch (e: any) {
      alert("Erro ao excluir: " + e.message);
    }
  };

  const addSharedBill = async (name: string, amount: number, dueDay: number, responsible: import("./types").PartnerType) => {
    try {
      await addDoc(collection(db, "sharedBills"), { name, amount, dueDay, responsible, paidMonths: [] });
    } catch (e: any) { alert(e.message); }
  };

  const toggleBillPaid = async (id: string, monthKey: string) => {
    const bill = sharedBills.find(b => b.id === id);
    if (!bill) return;
    const isPaid = bill.paidMonths.includes(monthKey);
    
    if (isPaid) {
      const newPaid = bill.paidMonths.filter(m => m !== monthKey);
      try {
        await updateDoc(doc(db, "sharedBills", id), { paidMonths: newPaid });
      } catch (e: any) { alert(e.message); }
    } else {
      const newPaid = [...bill.paidMonths, monthKey];
      try {
        await addDoc(collection(db, "transactions"), {
          type: "expense",
          description: `📌 Conta Fixa: ${bill.name}`,
          amount: bill.amount,
          category: "home",
          partner: bill.responsible || "both",
          date: new Date().toISOString()
        });
        
        await updateDoc(doc(db, "sharedBills", id), { paidMonths: newPaid });
      } catch (e: any) { alert(e.message); }
    }
  };

  const deleteSharedBill = async (id: string) => {
    try {
      await deleteDoc(doc(db, "sharedBills", id));
    } catch (e: any) { alert(e.message); }
  };

  const saveOCRTransaction = async (data: {
    description: string;
    amount: number;
    category: Category;
    type: TxType;
  }) => {
    const tx = {
      type: data.type,
      description: data.description,
      amount: data.amount,
      category: data.category,
      date: new Date().toISOString(),
    };
    await addDoc(collection(db, "transactions"), tx);
  };

  // Funções de Sonhos
  const contributeDream = async (id: string, amount: number) => {
    const dream = dreams.find(d => d.id === id);
    if (dream) {
      const newSaved = Math.min(dream.target, dream.saved + amount);
      await updateDoc(doc(db, "dreams", id), { saved: newSaved });
    }
  };

  const addDream = async (newDream: Omit<Dream, "id">) => {
    await addDoc(collection(db, "dreams"), newDream);
  };

  const updateDream = async (id: string, updated: Omit<Dream, "id">) => {
    await updateDoc(doc(db, "dreams", id), updated);
  };

  const removeDream = async (id: string) => {
    await deleteDoc(doc(db, "dreams", id));
  };

  // Funções de Objetivos
  const addObjective = async (text: string) => {
    await addDoc(collection(db, "objectives"), { text, done: false });
  };
  
  const toggleObjective = async (id: string) => {
    const obj = objectives.find(o => o.id === id);
    if (obj) {
      await updateDoc(doc(db, "objectives", id), { done: !obj.done });
    }
  };
  
  const removeObjective = async (id: string) => {
    await deleteDoc(doc(db, "objectives", id));
  };

  return (
    <div className="min-h-full">
      <div className="mx-auto max-w-md sm:max-w-xl px-4 pt-6 pb-32">
        {/* Inspirational chip */}
        <div className="glass rounded-full px-4 py-2 text-[12px] text-center text-slate-700 font-medium animate-fade-up">
          “Pequenas economias hoje, grandes conquistas amanhã.” <span className="text-pink-500">❤️</span>
        </div>

        {/* Header */}
        <header className="mt-5 flex items-center justify-between animate-fade-up">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 blur-lg bg-pink-400/40 rounded-full" />
              <div className="relative w-12 h-12 rounded-2xl bg-white/80 dark:bg-slate-800/80 backdrop-blur flex items-center justify-center shadow-md">
                <span className="animate-heart inline-flex">
                  <HeartIcon className="w-7 h-7" />
                </span>
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-brand-gradient leading-tight">
                Finanças do Casal
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Construindo sonhos juntos
              </p>
            </div>
          </div>
          <button
            onClick={() => setTheme(t => t === "light" ? "dark" : "light")}
            className="w-10 h-10 rounded-full flex items-center justify-center glass hover:bg-white/50 dark:hover:bg-slate-800/50 transition active:scale-95"
            aria-label="Alternar tema"
          >
            {theme === "light" ? "🌙" : "☀️"}
          </button>
        </header>

        {/* Reminders */}
        <div className="mt-6">
          <Reminders bills={sharedBills} settings={settings} />
        </div>

        {/* Month Selector */}
        <div className="mt-6">
          <MonthSelector currentDate={selectedDate} onChange={setSelectedDate} />
        </div>

        {/* Individual Panels */}
        <div className="mt-6">
          <IndividualPanels 
            transactions={currentMonthTransactions} 
            settings={settings} 
            onEditSalary={editSalary} 
            onEditNames={editCoupleNames}
          />
        </div>

        {/* Summary */}
        <div className="mt-6">
          <SummaryCards
            income={monthly.income}
            expense={monthly.expense}
            savings={monthly.savings}
            goal={monthlyGoal}
            onEditGoal={saveGoal}
          />
        </div>

        {/* Action buttons */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            onClick={() => openModal("income")}
            className="group relative overflow-hidden rounded-2xl py-4 px-3 bg-gradient-to-br from-emerald-500 to-green-600 text-white font-bold shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 active:scale-[0.98] transition"
          >
            <span className="absolute -right-6 -top-6 w-20 h-20 rounded-full bg-white/20 blur-xl group-hover:scale-125 transition" />
            <span className="relative flex items-center justify-center gap-2 text-sm">
              <PlusIcon className="w-5 h-5" />
              Adicionar Receita
            </span>
          </button>
          <button
            onClick={() => openModal("expense")}
            className="group relative overflow-hidden rounded-2xl py-4 px-3 bg-gradient-to-br from-rose-500 to-pink-600 text-white font-bold shadow-lg shadow-rose-500/30 hover:shadow-xl hover:shadow-rose-500/40 active:scale-[0.98] transition"
          >
            <span className="absolute -right-6 -top-6 w-20 h-20 rounded-full bg-white/20 blur-xl group-hover:scale-125 transition" />
            <span className="relative flex items-center justify-center gap-2 text-sm">
              <MinusIcon className="w-5 h-5" />
              Adicionar Despesa
            </span>
          </button>
        </div>

        {/* OCR Scanner button */}
        <button
          onClick={() => setScannerOpen(true)}
          className="mt-3 w-full group relative overflow-hidden rounded-2xl py-4 px-4 bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500 text-white font-bold shadow-lg shadow-violet-500/30 hover:shadow-xl hover:shadow-violet-500/40 active:scale-[0.98] transition"
        >
          <span className="absolute -right-6 -top-6 w-24 h-24 rounded-full bg-white/15 blur-xl group-hover:scale-125 transition" />
          <span className="absolute -left-6 -bottom-6 w-20 h-20 rounded-full bg-white/10 blur-lg" />
          <span className="relative flex items-center justify-center gap-2 text-sm">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            Escanear Nota Fiscal 📷
          </span>
          <span className="relative block text-[10px] text-white/80 mt-0.5">Tire uma foto e registre automaticamente</span>
        </button>

        {/* Dreams */}
        <div className="mt-8">
          <Dreams
            dreams={dreams}
            onContribute={contributeDream}
            onAddDream={addDream}
            onUpdateDream={updateDream}
            onRemoveDream={removeDream}
          />
        </div>

        {/* Objectives */}
        <div className="mt-8">
          <Objectives
            objectives={objectives}
            onAdd={addObjective}
            onToggle={toggleObjective}
            onRemove={removeObjective}
          />
        </div>

        {/* Shared Bills */}
        <div className="mt-8">
          <SharedBills 
            bills={sharedBills} 
            settings={settings} 
            currentDate={selectedDate}
            onAdd={addSharedBill}
            onTogglePaid={toggleBillPaid}
            onDelete={deleteSharedBill}
          />
        </div>

        {/* Stats */}
        <div className="mt-8">
          <Stats
            totalSaved={totalSaved}
            goalPct={goalPct}
            activeObjectives={activeObjectives}
          />
        </div>

        {/* Charts */}
        <div className="mt-8">
          <Charts transactions={currentMonthTransactions} selectedDate={selectedDate} />
        </div>

        {/* History */}
        <div className="mt-8">
          <History transactions={currentMonthTransactions} onEdit={openModalForEdit} />
        </div>

        <footer className="mt-10 text-center text-[11px] text-slate-400">
          Feito com <span className="text-pink-500">❤️</span> para casais que sonham juntos
        </footer>
      </div>

      {/* Floating quick add (mobile) */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex gap-2 glass rounded-full p-1.5 shadow-xl shadow-violet-500/20">
        <button
          onClick={() => setScannerOpen(true)}
          className="rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white text-xs font-bold px-3 py-2.5 flex items-center gap-1 hover:brightness-110 active:scale-95 transition"
          title="Escanear nota fiscal"
        >
          📷
        </button>
        <button
          onClick={() => openModal("income")}
          className="rounded-full bg-gradient-to-br from-emerald-500 to-green-600 text-white text-xs font-bold px-4 py-2.5 flex items-center gap-1.5 hover:brightness-110 active:scale-95 transition"
        >
          <PlusIcon className="w-4 h-4" /> Receita
        </button>
        <button
          onClick={() => openModal("expense")}
          className="rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-white text-xs font-bold px-4 py-2.5 flex items-center gap-1.5 hover:brightness-110 active:scale-95 transition"
        >
          <MinusIcon className="w-4 h-4" /> Despesa
        </button>
      </div>

      <TransactionModal
        open={modalOpen}
        type={modalType}
        editingTx={editingTx}
        settings={settings}
        selectedDate={selectedDate}
        onClose={() => setModalOpen(false)}
        onSave={saveTransaction}
        onDelete={() => editingTx && deleteTransaction(editingTx.id)}
      />

      <OCRScanner
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onSave={saveOCRTransaction}
      />
    </div>
  );
}
