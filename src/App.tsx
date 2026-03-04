import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { HabitList } from './components/HabitList';
import { HabitModal } from './components/HabitModal';
import { XPVault } from './components/XPVault';
import { DevMode } from './components/DevMode';
import { useHabitStore, type Habit } from './store/useHabitStore';
import { cn } from './lib/utils';
import { AnalyticsView } from './components/AnalyticsView';
import { MomentsView } from './components/MomentsView';
import { AchievementOverlay } from './components/AchievementOverlay';
import { LayoutDashboard, BarChart3, Trophy, Plus, Heart } from 'lucide-react';

type View = 'dashboard' | 'analytics' | 'xp-vault' | 'moments';

function App() {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [editingHabit, setEditingHabit] = useState<Habit | null | undefined>(undefined);

  const isModalOpen = editingHabit !== undefined;
  const closeModal = () => setEditingHabit(undefined);
  const openAddModal = () => setEditingHabit(null);
  const openEditModal = (habit: Habit) => setEditingHabit(habit);

  const processWatcher = useHabitStore((state) => state.processMidnightWatcher);

  // Run the midnight watcher on mount
  useEffect(() => {
    processWatcher();
  }, [processWatcher]);

  const renderView = () => {
    switch (activeView) {
      case 'analytics':
        return <AnalyticsView />;
      case 'xp-vault':
        return <XPVault onBack={() => setActiveView('dashboard')} />;
      case 'moments':
        return <MomentsView />;
      default:
        return <HabitList onEditHabit={openEditModal} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30">
      <Header />

      <main className="flex-1 overflow-y-auto relative">
        {renderView()}
      </main>

      {/* Navigation Bar */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-max px-2 py-2 bg-slate-800/80 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl flex items-center gap-2">
        <button
          onClick={() => setActiveView('dashboard')}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all font-bold text-sm",
            activeView === 'dashboard' ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/40" : "text-slate-400 hover:text-white"
          )}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Tracker</span>
        </button>

        <button
          onClick={() => setActiveView('analytics')}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all font-bold text-sm",
            activeView === 'analytics' ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/40" : "text-slate-400 hover:text-white"
          )}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Analytics</span>
        </button>

        <button
          onClick={() => setActiveView('moments')}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all font-bold text-sm",
            activeView === 'moments' ? "bg-rose-500 text-white shadow-lg shadow-rose-500/40" : "text-slate-400 hover:text-rose-400"
          )}
        >
          <Heart className="w-4 h-4" />
          <span>Memories</span>
        </button>

        <div className="w-px h-6 bg-slate-700 mx-1" />

        <button
          onClick={openAddModal}
          className="bg-indigo-500 hover:bg-indigo-400 text-white p-2.5 rounded-xl shadow-lg shadow-indigo-500/30 transition-all hover:scale-105 active:scale-95 group"
          title="Add Habit"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
        </button>

        <button
          onClick={() => setActiveView('xp-vault')}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all font-bold text-sm",
            activeView === 'xp-vault' ? "bg-amber-500 text-slate-900" : "text-slate-400 hover:text-amber-400"
          )}
        >
          <Trophy className="w-4 h-4" />
          <span className="hidden sm:inline">Milestones</span>
        </button>
      </div>

      {isModalOpen && (
        <HabitModal
          onClose={closeModal}
          habit={editingHabit || undefined}
        />
      )}

      {import.meta.env.DEV && <DevMode />}
      <AchievementOverlay />
    </div>
  );
}

export default App;
