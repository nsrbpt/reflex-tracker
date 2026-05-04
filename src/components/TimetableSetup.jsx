import React, { useState } from 'react';
import { Plus, Trash2, Calendar as CalendarIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api';

export default function TimetableSetup({ habits, reloadData }) {
  const [title, setTitle] = useState('');
  const [scheduleType, setScheduleType] = useState('everyday');
  const [customDays, setCustomDays] = useState([]); // 0=Sun, 1=Mon...
  const [isAdding, setIsAdding] = useState(false);

  const daysOfWeek = [
    { num: 1, label: 'Mon' },
    { num: 2, label: 'Tue' },
    { num: 3, label: 'Wed' },
    { num: 4, label: 'Thu' },
    { num: 5, label: 'Fri' },
    { num: 6, label: 'Sat' },
    { num: 0, label: 'Sun' }
  ];

  const handleToggleDay = (dayNum) => {
    setCustomDays(prev => 
      prev.includes(dayNum) ? prev.filter(d => d !== dayNum) : [...prev, dayNum]
    );
  };

  const handleAddHabit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    try {
      setIsAdding(true);
      const token = await getToken();
      await api.createHabit(token, {
        title,
        schedule_type: scheduleType,
        custom_days: scheduleType === 'custom' ? customDays.join(',') : ''
      });
      setTitle('');
      setScheduleType('everyday');
      setCustomDays([]);
      await reloadData();
    } catch (err) {
      alert(err.message);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this habit?')) {
      try {
        const token = await getToken();
        await api.deleteHabit(token, id);
        await reloadData();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem' }}>
      <h2 className="heading-2" style={{ marginBottom: '1.5rem' }}>Manage Habits</h2>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
        <div>
          <h3 className="heading-2" style={{ fontSize: '1.2rem' }}>Add New Habit</h3>
          <form onSubmit={handleAddHabit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Habit Title</label>
              <input 
                type="text" 
                className="glass-input" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="e.g. Read 10 pages, Gym"
                required
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Schedule</label>
              <select 
                className="glass-input" 
                value={scheduleType} 
                onChange={(e) => setScheduleType(e.target.value)}
                style={{ appearance: 'none', color: 'var(--text-primary)' }}
              >
                <option value="everyday" style={{ color: 'black' }}>Everyday</option>
                <option value="weekdays" style={{ color: 'black' }}>Weekdays (Mon-Fri)</option>
                <option value="weekends" style={{ color: 'black' }}>Weekends (Sat-Sun)</option>
                <option value="custom" style={{ color: 'black' }}>Custom Days</option>
              </select>
            </div>

            {scheduleType === 'custom' && (
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Select Days</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {daysOfWeek.map(day => (
                    <button
                      key={day.num}
                      type="button"
                      onClick={() => handleToggleDay(day.num)}
                      style={{
                        padding: '0.5rem',
                        borderRadius: '8px',
                        border: '1px solid var(--glass-border)',
                        background: customDays.includes(day.num) ? 'var(--accent-indigo)' : 'transparent',
                        color: customDays.includes(day.num) ? 'white' : 'var(--text-primary)',
                        cursor: 'pointer',
                        flex: '1 1 calc(25% - 0.5rem)',
                        fontSize: '0.875rem'
                      }}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button type="submit" disabled={isAdding || (scheduleType === 'custom' && customDays.length === 0)} className="glass-button" style={{ background: 'var(--accent-indigo)', borderColor: 'transparent', color: 'white', marginTop: '0.5rem' }}>
              {isAdding ? 'Adding...' : <><Plus size={18} /> Add Habit</>}
            </button>
          </form>
        </div>

        <div>
          <h3 className="heading-2" style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Your Habits</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <AnimatePresence>
              {habits.length === 0 && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }}
                  style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}
                >
                  No habits defined yet. Start building your routine!
                </motion.div>
              )}
              
              {habits.map(habit => (
                <motion.div 
                  key={habit.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  layout
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    padding: '1rem',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--glass-border)',
                    borderRadius: '8px',
                    borderLeft: `4px solid var(--accent-indigo)`
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CalendarIcon size={14} />
                      <span style={{ textTransform: 'capitalize' }}>
                        {habit.schedule_type === 'custom' 
                          ? habit.custom_days.split(',').map(d => daysOfWeek.find(w => w.num == d)?.label).join(', ')
                          : habit.schedule_type}
                      </span>
                    </div>
                    <div style={{ fontWeight: 500 }}>{habit.title}</div>
                  </div>
                  
                  <button 
                    onClick={() => handleDelete(habit.id)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                  >
                    <Trash2 size={18} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
