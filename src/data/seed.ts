import type { Dream, Objective, Transaction } from "../types";

export const seedDreams: Dream[] = [
  {
    id: "d1",
    emoji: "✈️",
    title: "Nossa Viagem",
    target: 15000,
    saved: 6450,
    gradient: "from-violet-500 via-fuchsia-500 to-pink-500",
  },
  {
    id: "d2",
    emoji: "🏠",
    title: "Nossa Casa",
    target: 80000,
    saved: 28400,
    gradient: "from-pink-500 via-rose-500 to-orange-400",
  },
  {
    id: "d3",
    emoji: "🚗",
    title: "Nosso Carro",
    target: 45000,
    saved: 12300,
    gradient: "from-blue-500 via-indigo-500 to-purple-500",
  },
];

export const seedObjectives: Objective[] = [
  { id: "o1", text: "Jantar romântico mensal 🍷", done: true },
  { id: "o2", text: "Reserva de emergência (R$ 10.000)", done: false },
  { id: "o3", text: "Curso juntos de fotografia 📸", done: false },
];

const now = new Date();
const day = (d: number) => {
  const x = new Date(now);
  x.setDate(now.getDate() - d);
  return x.toISOString();
};

export const seedTransactions: Transaction[] = [
  { id: "t1", type: "income",  description: "Salário Ana",       amount: 4800,  category: "salary",   date: day(2) },
  { id: "t2", type: "income",  description: "Salário Pedro",     amount: 5200,  category: "salary",   date: day(2) },
  { id: "t3", type: "expense", description: "Mercado da semana", amount: 620,   category: "food",     date: day(3) },
  { id: "t4", type: "expense", description: "Aluguel",           amount: 1800,  category: "home",     date: day(5) },
  { id: "t5", type: "income",  description: "Freela design",     amount: 950,   category: "freelance",date: day(6) },
  { id: "t6", type: "expense", description: "Cinema do casal 🎬",amount: 90,    category: "leisure",  date: day(7) },
  { id: "t7", type: "expense", description: "Uber",              amount: 48,    category: "transport",date: day(8) },
];
