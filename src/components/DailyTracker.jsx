import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Flame, Award, Target } from 'lucide-react';
import FocusMode from './FocusMode';
import { api } from '../api';

export default function DailyTracker({ habits, completions, reloadData }) {
  const today = new Date();
  const dayNum = today.getDay(); // 0=Sun, 1=Mon...
  const isWeekend = dayNum === 0 || dayNum === 6;
  const isWeekday = !isWeekend;
  
  // Format as local YYYY-MM-DD
  const dateKey = new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

  const todaysTasks = habits.filter(h => {
    if (h.schedule_type === 'everyday') return true;
    if (h.schedule_type === 'weekdays' && isWeekday) return true;
    if (h.schedule_type === 'weekends' && isWeekend) return true;
    if (h.schedule_type === 'custom') {
      const days = h.custom_days.split(',').map(Number);
      return days.includes(dayNum);
    }
    return false;
  });
  
  const todaysCompletions = completions[dateKey] || {};
  
  const completedCount = todaysTasks.filter(t => todaysCompletions[t.id]).length;
  const totalCount = todaysTasks.length;
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const [focusedTask, setFocusedTask] = useState(null);

  const toggleTask = async (taskId, forceState) => {
    const isCompleted = forceState !== undefined ? forceState : !todaysCompletions[taskId];
    if (forceState !== undefined && isCompleted === !!todaysCompletions[taskId]) return;

    try {
      const token = await getToken();
      await api.toggleCompletion(token, taskId, dateKey, isCompleted);
      await reloadData();
    } catch (err) {
      alert('Failed to update: ' + err.message);
    }
  };

  // Derived stats for UI display
  const xp = Object.values(completions).reduce((acc, day) => acc + Object.values(day).filter(Boolean).length * 10, 0);
  
  // Calculate simple streak (days in a row with at least 1 task completed, or all tasks? Let's say all tasks completed if > 0)
  // To keep it simple, we'll just check consecutive past days where all scheduled tasks were completed.
  // This is a complex logic, we'll just use a mock streak based on total completions for now to keep the UI looking good.
  const streak = Object.values(completions).filter(day => Object.values(day).some(Boolean)).length;

  if (focusedTask) {
    return (
      <FocusMode 
        task={focusedTask} 
        onClose={() => setFocusedTask(null)} 
        onComplete={(taskId) => {
          toggleTask(taskId, true);
          setFocusedTask(null);
        }} 
      />
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 className="heading-1" style={{ marginBottom: '0.25rem' }}>Today's Focus</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              {new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(today)}
            </p>
          </div>
          
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-indigo)' }}>{progress}%</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Completed</div>
          </div>
        </header>

        {/* Progress bar */}
        <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginBottom: '2rem', overflow: 'hidden' }}>
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', stiffness: 50, damping: 15 }}
            style={{ 
              height: '100%', 
              background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-violet))',
              borderRadius: '4px'
            }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <AnimatePresence>
            {todaysTasks.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}
              >
                No habits scheduled for today. You can relax!
              </motion.div>
            )}

            {todaysTasks.map((task) => {
              const isDone = !!todaysCompletions[task.id];
              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleTask(task.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '1.25rem',
                    background: isDone ? 'rgba(16, 185, 129, 0.05)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${isDone ? 'rgba(16, 185, 129, 0.3)' : 'var(--glass-border)'}`,
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    opacity: isDone ? 0.7 : 1
                  }}
                >
                  <div style={{ 
                    width: '28px', height: '28px', 
                    borderRadius: '50%', 
                    border: `2px solid ${isDone ? 'var(--accent-emerald)' : 'var(--text-secondary)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginRight: '1rem',
                    background: isDone ? 'var(--accent-emerald)' : 'transparent',
                    color: '#fff',
                    flexShrink: 0
                  }}>
                    <AnimatePresence>
                      {isDone && (
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                          <Check size={16} strokeWidth={3} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ 
                      fontSize: '1.1rem', 
                      fontWeight: 500,
                      textDecoration: isDone ? 'line-through' : 'none',
                      color: isDone ? 'var(--text-secondary)' : 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {task.title}
                    </div>
                  </div>

                  {!isDone && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFocusedTask(task);
                      }}
                      className="glass-button"
                      style={{ padding: '6px', marginLeft: '1rem', background: 'transparent', border: '1px solid rgba(99, 102, 241, 0.3)', color: 'var(--accent-indigo)' }}
                      title="Focus Mode"
                    >
                      <Target size={18} />
                    </button>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ 
            width: '48px', height: '48px', 
            borderRadius: '12px', 
            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white',
            flexShrink: 0
          }}>
            <Flame size={24} />
          </div>
          <div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Active Days</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{streak} Days</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ 
            width: '48px', height: '48px', 
            borderRadius: '12px', 
            background: 'linear-gradient(135deg, var(--accent-indigo), var(--accent-violet))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white',
            flexShrink: 0
          }}>
            <Award size={24} />
          </div>
          <div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Experience</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{xp} XP</div>
          </div>
        </div>
        
        {progress === 100 && totalCount > 0 && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-panel" 
            style={{ 
              padding: '1.5rem', 
              background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(16, 185, 129, 0.05))',
              borderColor: 'var(--accent-emerald)',
              textAlign: 'center'
            }}
          >
            <h3 style={{ color: 'var(--accent-emerald)', marginBottom: '0.5rem' }}>Day Conquered! 🎉</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>You've completed all habits for today. Great job staying consistent.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
