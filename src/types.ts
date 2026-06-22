export type TxType = "income" | "expense";

export type Category =
  | "salary"
  | "freelance"
  | "gift"
  | "food"
  | "home"
  | "transport"
  | "leisure"
  | "health"
  | "shopping"
  | "other";

export type PartnerType = "partner1" | "partner2" | "both";

export interface Transaction {
  id: string;
  type: TxType;
  description: string;
  amount: number;
  category: Category;
  date: string; // ISO
  partner?: PartnerType;
  isFixed?: boolean;
  installments?: number;
}

export interface CoupleSettings {
  partner1Name: string;
  partner2Name: string;
  partner1Salary: number;
  partner2Salary: number;
  splitRule: "50-50" | "proportional" | "custom";
  monthlyGoal: number;
}

export interface SharedBill {
  id: string;
  name: string;
  amount: number;
  dueDay: number;
  paidMonths: string[];
  responsible: PartnerType;
}

export interface Dream {
  id: string;
  emoji: string;
  title: string;
  target: number;
  saved: number;
  gradient: string; // tailwind classes
}

export interface Objective {
  id: string;
  text: string;
  done: boolean;
}
