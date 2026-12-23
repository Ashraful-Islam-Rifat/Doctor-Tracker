'use client';
import { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { api } from '@/lib/api';
import { COLORS } from '@/lib/fields';

const Chart = ({ title, children }) => (
  <figure><figcaption>{title}</figcaption><ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer></figure>
);

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/stats').then(setS).catch((e) => setError(e.message)); }, []);
  if (!s) return <p className={error ? 'error' : 'note'}>{error || 'Loading…'}</p>;
  return (
    <>
      <h1>Dashboard</h1>
      <div className="totals">
        <p><b>{s.doctors}</b>Total doctors</p>
        <p><b>{s.patients}</b>Total patients</p>
      </div>
      <div className="charts">
        <Chart title="New patients, last 14 days">
          <AreaChart data={s.daily}><XAxis dataKey="date" /><YAxis allowDecimals={false} width={30} /><Tooltip /><Area dataKey="patients" stroke="#0f6e6e" fill="#0f6e6e33" /></AreaChart>
        </Chart>
        <Chart title="Patients by condition">
          <PieChart>
            <Pie data={s.conditions} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90}>
              {s.conditions.map((c) => <Cell key={c.name} fill={COLORS[c.name]} />)}
            </Pie>
            <Tooltip /><Legend />
          </PieChart>
        </Chart>
        <Chart title="Patients per doctor (top 8)">
          <BarChart data={s.perDoctor} layout="vertical"><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" width={110} /><Tooltip /><Bar dataKey="patients" fill="#0f6e6e" /></BarChart>
        </Chart>
      </div>
    </>
  );
}
