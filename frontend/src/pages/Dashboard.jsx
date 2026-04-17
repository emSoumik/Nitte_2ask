import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ShieldCheck, 
  Activity,
  ChevronRight,
  Search
} from 'lucide-react';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis
} from 'recharts';
import { getDashboard } from '../api';
import { motion } from 'framer-motion';

const currency = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="h-[80vh] flex items-center justify-center">
      <div className="text-[14px] font-medium text-[var(--text-secondary)] animate-pulse">Syncing states...</div>
    </div>
  );

  const { totals, health_score: healthScore, forecast, insights, recent_audit_events: events } = data;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1200px] mx-auto space-y-12 pb-20"
    >
      {/* Header */}
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-[32px] font-bold tracking-tight text-[var(--text-primary)]">Overview</h1>
          <p className="text-[15px] text-[var(--text-secondary)] mt-1">
            Real-time financial status and verifiable trails.
          </p>
        </div>
        <button className="apple-button">
          <Plus className="w-4 h-4" />
          <span>New Entry</span>
        </button>
      </header>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="apple-card p-8 flex flex-col justify-between min-h-[160px]">
             <div className="flex justify-between items-start">
                <span className="text-[13px] font-semibold text-[var(--text-secondary)] uppercase tracking-tight">Total Inflow</span>
                <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)]" />
             </div>
             <div>
                <h2 className="text-[28px] font-bold text-[var(--text-primary)]">{currency(totals.income)}</h2>
                <div className="flex items-center gap-1.5 mt-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    <span className="text-[12px] text-green-500 font-medium">Verified state</span>
                </div>
             </div>
        </div>

        <div className="apple-card p-8 flex flex-col justify-between min-h-[160px]">
             <div className="flex justify-between items-start">
                <span className="text-[13px] font-semibold text-[var(--text-secondary)] uppercase tracking-tight">Total Outflow</span>
                <ArrowDownLeft className="w-4 h-4 text-[var(--text-secondary)]" />
             </div>
             <div>
                <h2 className="text-[28px] font-bold text-[var(--text-primary)]">{currency(totals.expense)}</h2>
                <div className="flex items-center gap-1.5 mt-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-400" />
                    <span className="text-[12px] text-red-400 font-medium">Active burn</span>
                </div>
             </div>
        </div>

        <div className="apple-card p-8 flex flex-col justify-between min-h-[160px]">
             <div className="flex justify-between items-start">
                <span className="text-[13px] font-semibold text-[var(--text-secondary)] uppercase tracking-tight">Health Score</span>
                <ShieldCheck className="w-4 h-4 text-[var(--text-secondary)]" />
             </div>
             <div>
                <h2 className="text-[28px] font-bold text-[var(--text-primary)]">{healthScore.score}%</h2>
                <div className="flex items-center gap-1.5 mt-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[var(--text-primary)]" />
                    <span className="text-[12px] text-[var(--text-secondary)] font-medium">Immutable audit grade</span>
                </div>
             </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="apple-card p-10">
         <div className="flex justify-between items-end mb-10">
            <div>
                <h3 className="text-[20px] font-bold">Projection</h3>
                <p className="text-[14px] text-[var(--text-secondary)] mt-1">Estimated 30-day runway trajectory.</p>
            </div>
            <div className="text-right">
                <p className="text-[12px] font-bold text-[var(--text-secondary)] uppercase tracking-tight">Final Balance</p>
                <p className="text-[20px] font-bold">{currency(forecast.projected_30_day_balance)}</p>
            </div>
         </div>
         <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecast.series}>
                <defs>
                   <linearGradient id="pColor" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="var(--text-primary)" stopOpacity={0.1}/>
                     <stop offset="95%" stopColor="var(--text-primary)" stopOpacity={0}/>
                   </linearGradient>
                </defs>
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} 
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'var(--bg-primary)', 
                    border: '1px solid var(--border-primary)',
                    borderRadius: '8px', 
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                  }}
                  cursor={{ stroke: 'var(--border-primary)', strokeWidth: 1 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="projected_balance" 
                  stroke="var(--text-primary)" 
                  strokeWidth={2} 
                  fillOpacity={1} 
                  fill="url(#pColor)" 
                />
              </AreaChart>
            </ResponsiveContainer>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Insights */}
        <div>
           <h3 className="text-[18px] font-bold mb-6 flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Intelligence Insights
           </h3>
           <div className="space-y-4">
              {insights.map((insight, i) => (
                <div key={i} className="p-5 border-b border-[var(--border-primary)] last:border-0 hover:bg-[var(--bg-secondary)] rounded-xl transition-all cursor-default group">
                   <div className="flex justify-between items-center mb-1">
                      <h4 className="text-[15px] font-bold group-hover:underline">{insight.title}</h4>
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--text-secondary)] opacity-0 group-hover:opacity-100 transition-opacity" />
                   </div>
                   <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed">{insight.explanation}</p>
                </div>
              ))}
           </div>
        </div>

        {/* Audit */}
        <div>
           <h3 className="text-[18px] font-bold mb-6 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              Verifiable Trail
           </h3>
           <div className="space-y-4">
              {events.slice(0, 5).map((event) => (
                <div key={event.id} className="flex items-center justify-between p-4 rounded-xl hover:bg-[var(--bg-secondary)] transition-all">
                   <div className="flex items-center gap-4">
                      <div className="w-2 h-2 rounded-full bg-[var(--text-primary)]" />
                      <div>
                         <p className="text-[14px] font-semibold capitalize">{event.action.replace('_', ' ')}</p>
                         <p className="text-[11px] text-[var(--text-secondary)] font-mono">{event.entity_type.toUpperCase()} #{event.entity_id}</p>
                      </div>
                   </div>
                   <p className="text-[12px] font-medium text-[var(--text-secondary)]">
                      {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </p>
                </div>
              ))}
           </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
