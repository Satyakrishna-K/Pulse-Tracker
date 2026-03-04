import { useState } from 'react';
import { X, Check, Target, Trophy } from 'lucide-react';
import { useHabitStore, type XPMilestone } from '../store/useHabitStore';
import { cn } from '../lib/utils';

export function MilestoneModal({ onClose, milestone }: { onClose: () => void, milestone?: XPMilestone }) {
    const addMilestone = useHabitStore((state) => state.addMilestone);
    const updateMilestone = useHabitStore((state) => state.updateMilestone);
    const habits = useHabitStore((state) => state.habits);
    const sections = useHabitStore((state) => state.sections);

    const [title, setTitle] = useState(milestone?.title || '');
    const [prize, setPrize] = useState(milestone?.prize_text || '');
    const [targetStreak, setTargetStreak] = useState(milestone?.target_streak || 30);
    const [selectedHabitIds, setSelectedHabitIds] = useState<string[]>(milestone?.linkedHabitIds || []);
    const [selectedSectionIds, setSelectedSectionIds] = useState<string[]>(milestone?.linkedSectionIds || []);

    const toggleHabit = (id: string) => {
        setSelectedHabitIds(prev =>
            prev.includes(id) ? prev.filter(hid => hid !== id) : [...prev, id]
        );
    };

    const toggleSection = (id: string) => {
        setSelectedSectionIds(prev =>
            prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !prize.trim()) return;

        if (milestone) {
            updateMilestone(milestone.id, {
                title,
                prize_text: prize,
                target_streak: targetStreak,
                linkedHabitIds: selectedHabitIds,
                linkedSectionIds: selectedSectionIds
            });
        } else {
            addMilestone(title, prize, targetStreak, selectedHabitIds, selectedSectionIds);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-[60] animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center p-8 border-b border-slate-800 shrink-0">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20">
                            <Trophy className="w-6 h-6 text-amber-500" />
                        </div>
                        <h2 className="text-3xl font-black text-white tracking-tight">
                            {milestone ? 'Edit Mega-Contract' : 'New Mega-Contract'}
                        </h2>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8 overflow-y-auto custom-scrollbar">
                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-400 uppercase tracking-widest">Quest Title</label>
                                <input
                                    autoFocus
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Master Routine"
                                    className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-5 py-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all font-bold text-lg shadow-inner"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-400 uppercase tracking-widest">Reward Prize</label>
                                <input
                                    type="text"
                                    value={prize}
                                    onChange={(e) => setPrize(e.target.value)}
                                    placeholder="e.g. Weekend Getaway"
                                    className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-5 py-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all font-bold text-lg shadow-inner"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-bold text-slate-400 uppercase tracking-widest flex justify-between">
                                    Target Streak
                                    <span className="text-amber-500">{targetStreak} Days</span>
                                </label>
                                <input
                                    type="range"
                                    min="7"
                                    max="365"
                                    step="1"
                                    value={targetStreak}
                                    onChange={(e) => setTargetStreak(parseInt(e.target.value))}
                                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                />
                                <div className="flex justify-between text-[10px] text-slate-600 font-bold uppercase tracking-tighter">
                                    <span>7 Days</span>
                                    <span>1 Year</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-4">
                                <label className="text-sm font-bold text-slate-400 uppercase tracking-widest">Link Habits & Sections</label>

                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-slate-500 mb-2">Sections</p>
                                    <div className="flex flex-wrap gap-2">
                                        {sections.map(s => (
                                            <button
                                                key={s.id}
                                                type="button"
                                                onClick={() => toggleSection(s.id)}
                                                className={cn(
                                                    "px-4 py-2 rounded-xl border text-sm font-bold transition-all",
                                                    selectedSectionIds.includes(s.id)
                                                        ? "bg-amber-500/20 border-amber-500 text-amber-400"
                                                        : "bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-600"
                                                )}
                                            >
                                                {s.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-slate-500 mb-2">Individual Habits</p>
                                    <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                                        {habits.map(h => (
                                            <button
                                                key={h.id}
                                                type="button"
                                                onClick={() => toggleHabit(h.id)}
                                                className={cn(
                                                    "flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-bold transition-all",
                                                    selectedHabitIds.includes(h.id)
                                                        ? "bg-indigo-500/20 border-indigo-500 text-indigo-400"
                                                        : "bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600"
                                                )}
                                            >
                                                <span>{h.name}</span>
                                                {selectedHabitIds.includes(h.id) && <Check className="w-4 h-4" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-slate-800 flex justify-end gap-4 shrink-0">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-8 py-4 text-slate-400 hover:text-white font-bold transition-colors rounded-2xl"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!title.trim() || !prize.trim() || (selectedHabitIds.length === 0 && selectedSectionIds.length === 0)}
                            className="px-10 py-4 bg-amber-500 hover:bg-amber-400 text-slate-900 font-black rounded-2xl transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-xl shadow-amber-500/20 flex items-center gap-2"
                        >
                            <Target className="w-5 h-5" />
                            {milestone ? 'Save Contract' : 'Launch Quest'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
