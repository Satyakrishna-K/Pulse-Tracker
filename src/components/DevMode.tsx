import { useState } from 'react';
import { useHabitStore } from '../store/useHabitStore';
import { addDays } from 'date-fns';
import { Bug, RefreshCw, RefreshCcw } from 'lucide-react';


export function DevMode() {
    const [isOpen, setIsOpen] = useState(false);
    const processWatcher = useHabitStore((state) => state.processMidnightWatcher);
    const lastOpenedStr = useHabitStore((state) => state.lastOpenedDate);

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 px-6 py-4 bg-rose-600 hover:bg-rose-500 text-white rounded-full shadow-2xl transition-all z-[9999] border-4 border-rose-900 flex items-center gap-3 font-bold uppercase tracking-wider animate-bounce"
                title="Open Dev Tools"
            >
                <Bug className="w-6 h-6" />
                Simulate 24H (Dev Mode)
            </button>
        );
    }

    const handleSimulatePassage = () => {
        if (!lastOpenedStr) return;
        const nextDate = addDays(new Date(lastOpenedStr), 1);
        processWatcher(nextDate);
    };

    const handleResetData = () => {
        localStorage.removeItem('pulse-habit-storage');
        window.location.reload();
    };

    return (
        <div className="fixed bottom-4 right-4 p-4 bg-slate-800 border-2 border-rose-500/30 rounded-2xl shadow-2xl z-50 animate-in slide-in-from-bottom-5">
            <div className="flex items-center justify-between mb-4 border-b border-slate-700 pb-2">
                <h3 className="text-rose-400 font-bold flex items-center gap-2 text-sm uppercase tracking-wider">
                    <Bug className="w-4 h-4" /> Dev Mode Active
                </h3>
                <button
                    onClick={() => setIsOpen(false)}
                    className="text-slate-400 hover:text-white transition-colors text-xl leading-none"
                >
                    ×
                </button>
            </div>

            <div className="space-y-3">
                <p className="text-xs text-slate-400 font-mono bg-slate-900 p-2 rounded">
                    Last Opened: <span className="text-slate-300">{lastOpenedStr || "Never"}</span>
                </p>

                <button
                    onClick={handleSimulatePassage}
                    className="w-full py-2 bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-300 font-medium rounded-lg transition-colors flex items-center justify-center gap-2 border border-indigo-500/30 text-sm"
                >
                    <RefreshCw className="w-4 h-4" />
                    Simulate +24 Hours (Midnight Pass)
                </button>

                <button
                    onClick={handleResetData}
                    className="w-full py-2 bg-rose-500/10 hover:bg-rose-500/30 text-rose-400 font-medium rounded-lg transition-colors flex items-center justify-center gap-2 border border-rose-500/20 text-sm"
                >
                    <RefreshCcw className="w-4 h-4" />
                    Clear LocalStorage
                </button>
            </div>
        </div>
    );
}
