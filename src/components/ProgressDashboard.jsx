import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Award, Zap } from 'lucide-react';

export default function ProgressDashboard({ habits, completions }) {
  // Generate last 7 days keys correctly using local timezone
  const last7Days = Array.from({length: 7}, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
  }).reverse();

  // Simple mock data for graph height if missing
  const getCompletionCount = (dateStr) => {
    const dayData = completions[dateStr] || {};
    return Object.values(dayData).filter(Boolean).length;
  };

  const maxCompleted = Math.max(1, ...last7Days.map(getCompletionCount));
  
  const totalCompleted = Object.values(completions).reduce((acc, day) => acc + Object.values(day).filter(Boolean).length, 0);
  const xp = totalCompleted * 10;
  const streak = Object.values(completions).filter(day => Object.values(day).some(Boolean)).length;

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <h2 className="heading-1">Consistency Analytics</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
        
        <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: 'var(--accent-blue)' }}>
            <TrendingUp size={20} />
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Total Completed</h3>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>
            {totalCompleted}
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>All-time habits finished</div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: 'var(--accent-violet)' }}>
            <Award size={20} />
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Level</h3>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>
            {Math.floor(xp / 100) + 1}
          </div>
          <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', marginTop: '0.5rem' }}>
            <div style={{ width: `${xp % 100}%`, height: '100%', background: 'var(--accent-violet)', borderRadius: '2px' }} />
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '0.5rem', textAlign: 'right' }}>
            {xp % 100}/100 to next level
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: '#f59e0b' }}>
            <Zap size={20} />
            <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Active Days</h3>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>
            {streak}
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total active days</div>
        </div>
      </div>

      <h3 className="heading-2" style={{ marginTop: '3rem', marginBottom: '1.5rem' }}>Weekly Activity</h3>
      
      <div style={{ 
        display: 'flex', 
        alignItems: 'flex-end', 
        gap: '0.5rem', 
        height: '200px', 
        padding: '2rem 1rem',
        background: 'rgba(0,0,0,0.2)',
        borderRadius: '12px',
        overflowX: 'auto'
      }}>
        {last7Days.map((dateStr, i) => {
          const count = getCompletionCount(dateStr);
          const heightPct = count === 0 ? 5 : (count / maxCompleted) * 100;
          const dayName = new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
          
          return (
            <div key={dateStr} style={{ flex: 1, minWidth: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${heightPct}%` }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  style={{ 
                    width: '100%',
                    maxWidth: '40px', 
                    background: count > 0 ? 'linear-gradient(to top, var(--accent-blue), var(--accent-violet))' : 'rgba(255,255,255,0.05)',
                    borderRadius: '6px 6px 0 0',
                    display: 'flex',
                    justifyContent: 'center'
                  }}
                >
                  {count > 0 && <span style={{ marginTop: '-24px', fontSize: '0.875rem', fontWeight: 600 }}>{count}</span>}
                </motion.div>
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                {dayName}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
}
