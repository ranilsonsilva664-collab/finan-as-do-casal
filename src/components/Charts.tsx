import { useMemo } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { Transaction } from '../types';
import { categoryMeta } from './Icons';

interface Props {
  transactions: Transaction[];
  selectedDate: Date;
}

export default function Charts({ transactions, selectedDate }: Props) {
  const pieData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const grouped = expenses.reduce((acc, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped)
      .map(([cat, amount]) => ({
        name: categoryMeta[cat as keyof typeof categoryMeta].label,
        value: amount,
        color: categoryMeta[cat as keyof typeof categoryMeta].color.includes('emerald') ? '#10b981' :
               categoryMeta[cat as keyof typeof categoryMeta].color.includes('rose') ? '#f43f5e' :
               categoryMeta[cat as keyof typeof categoryMeta].color.includes('amber') ? '#f59e0b' :
               categoryMeta[cat as keyof typeof categoryMeta].color.includes('blue') ? '#3b82f6' :
               categoryMeta[cat as keyof typeof categoryMeta].color.includes('violet') ? '#8b5cf6' :
               categoryMeta[cat as keyof typeof categoryMeta].color.includes('purple') ? '#a855f7' :
               categoryMeta[cat as keyof typeof categoryMeta].color.includes('indigo') ? '#6366f1' :
               categoryMeta[cat as keyof typeof categoryMeta].color.includes('cyan') ? '#06b6d4' :
               '#94a3b8'
      }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const barData = useMemo(() => {
    const daysInMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0).getDate();
    const data = Array.from({ length: daysInMonth }, (_, i) => ({
      day: String(i + 1),
      Receitas: 0,
      Despesas: 0,
    }));

    transactions.forEach(tx => {
      const d = new Date(tx.date).getDate() - 1;
      if (tx.type === 'income') data[d].Receitas += tx.amount;
      if (tx.type === 'expense') data[d].Despesas += tx.amount;
    });

    return data;
  }, [transactions, selectedDate]);

  return (
    <section className="space-y-4">
      <div className="mb-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Análise do Mês</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">Visão detalhada das finanças</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Despesas por categoria */}
        <div className="glass rounded-3xl p-4">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4 text-center">Despesas por Categoria</h3>
          {pieData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`}
                    contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400 dark:text-slate-500">
              Nenhuma despesa registrada neste mês
            </div>
          )}
        </div>

        {/* Fluxo Diário */}
        <div className="glass rounded-3xl p-4">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4 text-center">Fluxo Diário</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                  formatter={(val: number) => `R$ ${val.toFixed(2).replace('.', ',')}`}
                  contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Receitas" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="Despesas" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
