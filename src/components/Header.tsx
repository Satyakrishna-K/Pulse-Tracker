import { Heart, Flame } from 'lucide-react';
import { useHabitStore } from '../store/useHabitStore';
import { format } from 'date-fns';

export function Header() {
    const habits = useHabitStore((state) => state.habits);
    const graceDays = useHabitStore((state) => state.grace_day_balance);
    const completionStreak = useHabitStore((state) => state.completionStreak);
    const today = format(new Date(), 'EEEE, MMMM d');

    const positiveHabits = habits.filter(h => h.type === 'positive');
    const completedCount = positiveHabits.filter(h => h.checked_status).length;
    const totalCount = positiveHabits.length;
    const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

    return (
        <header className="flex flex-col md:flex-row md:items-center justify-between py-6 px-4 md:px-8 border-b border-slate-800 gap-6">
            <div className="flex items-center justify-between md:justify-start md:gap-8">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                        Pulse
                    </h1>
                    <p className="text-sm text-slate-400 mt-1 font-medium">{today}</p>
                </div>

                {/* Progress Bar (Style B) */}
                {totalCount > 0 && (
                    <div className="hidden lg:flex flex-row items-center gap-8">
                        <div className="flex flex-col w-48 gap-2">
                            <div className="flex justify-between items-end">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Daily Progress</span>
                                <span className="text-xs font-mono font-bold text-indigo-400">{completedCount}/{totalCount}</span>
                            </div>
                            <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
                                <div
                                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(99,102,241,0.3)]"
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                        </div>

                        {/* Completion Streak (Perfect Days) */}
                        {completionStreak > 0 && (
                            <div className="flex flex-col w-32 gap-2">
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Perfect Days</span>
                                    <span className="text-xs font-mono font-bold text-orange-400">{completionStreak}</span>
                                </div>
                                <div className="flex items-center gap-1.5 h-2">
                                    {Array.from({ length: Math.min(completionStreak, 5) }).map((_, i) => (
                                        <Flame key={i} className="w-3.5 h-3.5 text-orange-500 fill-orange-500/20" />
                                    ))}
                                    {completionStreak > 5 && <span className="text-[10px] text-orange-500/50 font-bold">...</span>}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="flex items-center gap-4">
                {/* Mobile/Small Progress Text */}
                {totalCount > 0 && (
                    <div className="lg:hidden flex items-center gap-3 bg-slate-800/50 px-3 py-1.5 rounded-xl border border-slate-700/30">
                        <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                        <span className="text-xs font-bold text-slate-300">{completedCount}/{totalCount} Tasks</span>
                    </div>
                )}

                <div className="flex items-center gap-2 bg-slate-800/80 px-4 py-2 rounded-2xl border border-slate-700/50 shadow-inner">
                    <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                    <span className="font-bold text-rose-100 text-lg">{graceDays}</span>
                </div>
            </div>
        </header>
    );
}
