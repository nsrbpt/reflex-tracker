import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, X } from 'lucide-react';
import { motion } from 'framer-motion';

export default function FocusMode({ task, onClose, onComplete }) {
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes default
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      clearInterval(interval);
      setIsActive(false);
      // Automatically complete the task when time is up
      if (onComplete) onComplete(task.id);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, task.id, onComplete]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(25 * 60);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const progressPct = ((25 * 60 - timeLeft) / (25 * 60)) * 100;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass-panel" 
      style={{ 
        padding: '3rem', 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center',
        position: 'relative',
        background: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(20px)',
        zIndex: 10
      }}
    >
      <button 
        onClick={onClose}
        style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
      >
        <X size={24} />
      </button>

      <div style={{ color: 'var(--accent-indigo)', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1rem' }}>
        Deep Focus
      </div>
      
      <h2 className="heading-1" style={{ textAlign: 'center', marginBottom: '3rem' }}>{task.title}</h2>

      {/* Circular Timer representation */}
      <div style={{ position: 'relative', width: '250px', height: '250px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '3rem' }}>
        <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
          <circle 
            cx="125" cy="125" r="120" 
            fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8"
          />
          <motion.circle 
            cx="125" cy="125" r="120" 
            fill="none" stroke="var(--accent-indigo)" strokeWidth="8"
            strokeDasharray="753.98" // 2 * pi * 120
            strokeDashoffset={753.98 - (progressPct / 100) * 753.98}
            strokeLinecap="round"
            transition={{ duration: 1, ease: "linear" }}
          />
        </svg>
        <div style={{ fontSize: '4.5rem', fontWeight: 800, fontFamily: 'monospace', letterSpacing: '-2px' }}>
          {formatTime(timeLeft)}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <button 
          onClick={toggleTimer}
          className="glass-button"
          style={{ width: '64px', height: '64px', borderRadius: '50%', background: isActive ? 'rgba(244, 63, 94, 0.2)' : 'rgba(99, 102, 241, 0.2)', color: isActive ? 'var(--accent-rose)' : 'var(--accent-indigo)', borderColor: 'transparent', padding: 0 }}
        >
          {isActive ? <Pause size={28} /> : <Play size={28} style={{ marginLeft: '4px' }} />}
        </button>
        <button 
          onClick={resetTimer}
          className="glass-button"
          style={{ width: '64px', height: '64px', borderRadius: '50%', padding: 0 }}
        >
          <RotateCcw size={24} />
        </button>
      </div>
    </motion.div>
  );
}
