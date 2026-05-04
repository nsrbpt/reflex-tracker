import { useState, useEffect, useCallback } from 'react';
import { Calendar, CheckSquare, BarChart2 } from 'lucide-react';
import { Show, SignInButton, UserButton, useAuth } from '@clerk/react';
import './App.css';

import DailyTracker from './components/DailyTracker';
import TimetableSetup from './components/TimetableSetup';
import ProgressDashboard from './components/ProgressDashboard';
import { api } from './api';

function MainApp() {
  const { getToken } = useAuth();
  const [activeTab, setActiveTab] = useState('daily');
  const [habits, setHabits] = useState([]);
  const [completions, setCompletions] = useState({});
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const token = await getToken();
      if (!token) return;
      
      const [habitsData, completionsData] = await Promise.all([
        api.getHabits(token),
        api.getCompletions(token)
      ]);
      setHabits(habitsData);
      setCompletions(completionsData);
    } catch (err) {
      console.error('Failed to load data', err);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', color: 'var(--text-secondary)' }}>
        Loading your data...
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'daily':
        return <DailyTracker habits={habits} completions={completions} reloadData={loadData} getToken={getToken} />;
      case 'setup':
        return <TimetableSetup habits={habits} reloadData={loadData} getToken={getToken} />;
      case 'progress':
        return <ProgressDashboard habits={habits} completions={completions} />;
      default:
        return <DailyTracker habits={habits} completions={completions} reloadData={loadData} getToken={getToken} />;
    }
  };

  return (
    <div className="app-container">
      <header className="header glass-panel" style={{ padding: '1rem 2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="heading-2 text-gradient" style={{ marginBottom: 0 }}>Reflex Engine</h1>
        </div>
        
        <nav className="nav-tabs">
          <button 
            className={`nav-tab ${activeTab === 'daily' ? 'active' : ''}`}
            onClick={() => setActiveTab('daily')}
          >
            <CheckSquare size={18} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-bottom' }}/>
            Today
          </button>
          <button 
            className={`nav-tab ${activeTab === 'setup' ? 'active' : ''}`}
            onClick={() => setActiveTab('setup')}
          >
            <Calendar size={18} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-bottom' }}/>
            Habits
          </button>
          <button 
            className={`nav-tab ${activeTab === 'progress' ? 'active' : ''}`}
            onClick={() => setActiveTab('progress')}
          >
            <BarChart2 size={18} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-bottom' }}/>
            Stats
          </button>
        </nav>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
          <UserButton />
        </div>
      </header>

      <main>
        {renderContent()}
      </main>
    </div>
  );
}

function App() {
  return (
    <>
      <Show when="signed-in">
        <MainApp />
      </Show>
      <Show when="signed-out">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: 'var(--bg-primary)' }}>
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}>
            <h1 className="heading-1 text-gradient">Reflex Tracker</h1>
            <SignInButton mode="modal">
              <button className="glass-button" style={{ background: 'var(--accent-indigo)', borderColor: 'transparent', color: 'white' }}>
                Sign In to Continue
              </button>
            </SignInButton>
          </div>
        </div>
      </Show>
    </>
  );
}

export default App;
