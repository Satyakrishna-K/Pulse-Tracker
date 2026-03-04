import { useHabitStore } from '../store/useHabitStore';
import { Heatmap } from './Heatmap';
import { Flame, Calendar, Info, TrendingUp, AlertTriangle, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { subDays, format, isAfter, parseISO, startOfToday, getDay } from 'date-fns';
import { useMemo } from 'react';

export function AnalyticsView() {
    const habits = useHabitStore(state => state.habits);
    const graceHistory = useHabitStore(state => state.graceHistory);
    const today = startOfToday();

    // -- LOGIC: Pulse Scores --
    const pulseScores = useMemo(() => {
        const calculateStats = (days: number) => {
            const cutoff = subDays(today, days);
            const positiveHabits = habits.filter(h => h.type === 'positive');
            if (positiveHabits.length === 0) return 0;

            let totalChecks = 0;
            positiveHabits.forEach(habit => {
                const recentChecks = habit.history.filter(date => isAfter(parseISO(date), cutoff));
                totalChecks += recentChecks.length;
            });

            const maxPossible = positiveHabits.length * days;
            return Math.round((totalChecks / maxPossible) * 100) || 0;
        };

        return {
            sevenDay: calculateStats(7),
            thirtyDay: calculateStats(30)
        };
    }, [habits, today]);

    // -- LOGIC: Danger Zone (Success by Weekday) --
    const dangerZoneData = useMemo(() => {
        const weekdayCounts = Array(7).fill(0);
        const weekdaySuccess = Array(7).fill(0);
        const positiveHabits = habits.filter(h => h.type === 'positive');

        if (positiveHabits.length === 0) return [];

        // We'll analyze the last 30 days
        for (let i = 0; i < 30; i++) {
            const day = subDays(today, i);
            const dateStr = format(day, 'yyyy-MM-dd');
            const dayOfWeek = getDay(day);

            weekdayCounts[dayOfWeek] += positiveHabits.length;

            positiveHabits.forEach(h => {
                if (h.history.includes(dateStr)) {
                    weekdaySuccess[dayOfWeek] += 1;
                }
            });
        }

        const daysLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        return daysLabels.map((label, i) => ({
            label,
            percentage: weekdayCounts[i] > 0 ? Math.round((weekdaySuccess[i] / weekdayCounts[i]) * 100) : 0
        }));
    }, [habits, today]);

    if (habits.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-20 text-slate-500 mt-10">
                <Calendar className="w-16 h-16 mb-4 opacity-20" />
                <p className="text-xl font-semibold text-slate-300">No data to analyze yet.</p>
                <p className="text-base mt-2">Start tracking habits to see your consistency flow.</p>
            </div>
        );
    }

    return (
        <div className="space-y-12 pt-8 px-4 md:px-8 pb-40 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col gap-2">
                <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                    <TrendingUp className="w-8 h-8 text-indigo-400" />
                    Pulse Intelligence
                </h2>
                <p className="text-slate-400 font-medium">Deep insights into your lifestyle patterns.</p>
            </header>

            {/* PULSE SCORES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="relative group overflow-hidden bg-slate-800/20 border border-slate-700/50 rounded-[2rem] p-8 transition-all hover:bg-slate-800/30">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-indigo-500/10 rounded-2xl">
                            <CheckCircle2 className="w-6 h-6 text-indigo-400" />
                        </div>
                        <span className="text-4xl font-black text-white">{pulseScores.sevenDay}%</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-100">7-Day Pulse</h3>
                    <p className="text-sm text-slate-400 mt-1">Short-term consistency score.</p>
                    <div className="mt-6 h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-indigo-500 rounded-full transition-all duration-1000"
                            style={{ width: `${pulseScores.sevenDay}%` }}
                        />
                    </div>
                </div>

                <div className="relative group overflow-hidden bg-slate-800/20 border border-slate-700/50 rounded-[2rem] p-8 transition-all hover:bg-slate-800/30">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-teal-500/10 rounded-2xl">
                            <TrendingUp className="w-6 h-6 text-teal-400" />
                        </div>
                        <span className="text-4xl font-black text-white">{pulseScores.thirtyDay}%</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-100">30-Day Pulse</h3>
                    <p className="text-sm text-slate-400 mt-1">Monthly momentum snapshot.</p>
                    <div className="mt-6 h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-teal-500 rounded-full transition-all duration-1000"
                            style={{ width: `${pulseScores.thirtyDay}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* DANGER ZONE (Weekday Analysis) */}
            <section className="space-y-6">
                <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    <h3 className="text-xl font-bold text-white">The Danger Zone</h3>
                </div>
                <div className="bg-slate-800/20 border border-slate-700/50 rounded-[2rem] p-8">
                    <div className="flex items-end justify-between gap-2 h-40">
                        {dangerZoneData.map((day) => (
                            <div key={day.label} className="flex-1 flex flex-col items-center gap-4 group">
                                <div className="relative w-full flex flex-col justify-end h-full">
                                    <div
                                        className={cn(
                                            "w-full rounded-t-lg transition-all duration-700 group-hover:opacity-100",
                                            day.percentage < 50 ? "bg-rose-500 opacity-60" : "bg-indigo-500 opacity-40"
                                        )}
                                        style={{ height: `${day.percentage}%` }}
                                    >
                                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {day.percentage}%
                                        </span>
                                    </div>
                                </div>
                                <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">{day.label}</span>
                            </div>
                        ))}
                    </div>
                    <p className="mt-8 text-sm text-slate-400 text-center italic">
                        {dangerZoneData.sort((a, b) => a.percentage - b.percentage)[0].percentage < 100
                            ? `Heads up! ${dangerZoneData.sort((a, b) => a.percentage - b.percentage)[0].label}s seem to be your toughest days.`
                            : "You're crushing it across the board!"}
                    </p>
                </div>
            </section>

            {/* GRACE WALL */}
            <section className="space-y-6">
                <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                    <h3 className="text-xl font-bold text-white">The Grace Wall</h3>
                </div>
                <div className="bg-slate-800/20 border border-slate-700/50 rounded-[2rem] p-8">
                    {graceHistory.length === 0 ? (
                        <p className="text-sm text-slate-500 text-center py-4 italic">No streaks saved by Grace Days yet. You're a machine!</p>
                    ) : (
                        <div className="flex flex-wrap gap-3">
                            {graceHistory.slice(-10).reverse().map((date, idx) => (
                                <div key={idx} className="flex items-center gap-2 bg-slate-900/60 px-4 py-2 rounded-xl border border-slate-700/50">
                                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                                    <span className="text-sm font-medium text-slate-300">{format(parseISO(date), 'MMM d')}</span>
                                </div>
                            ))}
                            {graceHistory.length > 10 && <span className="text-slate-600 self-center text-xs font-bold px-2">+ {graceHistory.length - 10} more</span>}
                        </div>
                    )}
                </div>
            </section>

            {/* INDIVIDUAL HABITS HEATMAPS */}
            <section className="space-y-6">
                <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-slate-400" />
                    <h3 className="text-xl font-bold text-white">Habit Patterns</h3>
                </div>
                <div className="grid gap-6">
                    {habits.map(habit => (
                        <div
                            key={habit.id}
                            className="bg-slate-800/10 border border-slate-700/30 rounded-3xl p-6 hover:border-slate-600 transition-colors group"
                        >
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-3">
                                        <h3 className="text-lg font-bold text-slate-50">
                                            {habit.name}
                                        </h3>
                                        <span className={cn(
                                            "px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider",
                                            habit.type === 'positive'
                                                ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                                                : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                        )}>
                                            {habit.type === 'positive' ? 'Build' : 'Quit'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
                                        <span className="flex items-center gap-1">
                                            <Flame className="w-3.5 h-3.5 text-orange-500" />
                                            Streak: <span className="text-slate-300">{habit.current_streak}d</span>
                                        </span>
                                        <span className="flex items-center gap-1">
                                            Best: <span className="text-slate-300">{habit.max_streak}d</span>
                                        </span>
                                    </div>
                                </div>

                                <div className="flex-1 md:max-w-md bg-slate-900/40 p-4 rounded-2xl border border-slate-800/50">
                                    <Heatmap
                                        completedDates={habit.history}
                                        colorClassName={habit.type === 'positive' ? "bg-indigo-500" : "bg-rose-500"}
                                    />
                                    <div className="flex justify-between mt-3 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                                        <span>90 Days Ago</span>
                                        <span>Today</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="bg-indigo-500/5 border border-indigo-500/20 rounded-2xl p-4 flex gap-4 items-start">
                <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-slate-400 leading-relaxed">
                    **Pulse Intelligence** analyzes your routines to help you identify friction points. Use the **Danger Zone** to anticipate your toughest days and save your **Grace Days** for them!
                </p>
            </div>
        </div>
    );
}
