import { useState } from 'react';
import { X, Plus, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { useHabitStore, type Habit } from '../store/useHabitStore';
import { cn } from '../lib/utils';

export function HabitModal({ onClose, habit }: { onClose: () => void, habit?: Habit }) {
    const addHabit = useHabitStore((state) => state.addHabit);
    const updateHabit = useHabitStore((state) => state.updateHabit);
    const sections = useHabitStore((state) => state.sections);
    const addSection = useHabitStore((state) => state.addSection);

    const [name, setName] = useState(habit?.name || '');
    const [type, setType] = useState<'positive' | 'negative'>(habit?.type || 'positive');
    const [sectionId, setSectionId] = useState<string>(habit?.sectionId || '');
    const [newSectionName, setNewSectionName] = useState('');
    const [isCreatingSection, setIsCreatingSection] = useState(false);
    const [hasReward, setHasReward] = useState(!!habit?.reward_contract);
    const [targetStreak, setTargetStreak] = useState(habit?.reward_contract?.target_streak || 30);
    const [prizeText, setPrizeText] = useState(habit?.reward_contract?.prize_text || '');
    const [subTasks, setSubTasks] = useState<{ id: string, name: string, completed: boolean }[]>(habit?.subTasks || []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;

        let finalSectionId = sectionId;
        if (isCreatingSection && newSectionName.trim()) {
            finalSectionId = addSection(newSectionName);
        }

        const rewardContract = hasReward && targetStreak > 0 && prizeText.trim()
            ? { target_streak: targetStreak, prize_text: prizeText }
            : undefined;

        if (habit) {
            updateHabit(habit.id, {
                name,
                type,
                sectionId: finalSectionId || undefined,
                reward_contract: rewardContract,
                subTasks: subTasks
            });
        } else {
            addHabit(name, type, finalSectionId || undefined, rewardContract, subTasks);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center p-6 border-b border-slate-800">
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                        {habit ? 'Edit Habit' : 'New Habit'}
                    </h2>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Habit Name</label>
                        <input
                            autoFocus
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Read 10 pages"
                            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium text-lg"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Habit Type</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setType('positive')}
                                className={cn(
                                    "px-4 py-3 rounded-xl border text-sm font-bold transition-all",
                                    type === 'positive'
                                        ? "bg-indigo-500/20 border-indigo-500 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                                        : "bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-600 hover:text-slate-400"
                                )}
                            >
                                BUILD (Do)
                            </button>
                            <button
                                type="button"
                                onClick={() => setType('negative')}
                                className={cn(
                                    "px-4 py-3 rounded-xl border text-sm font-bold transition-all",
                                    type === 'negative'
                                        ? "bg-rose-500/20 border-rose-500 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.2)]"
                                        : "bg-slate-800 border-slate-700 text-slate-500 hover:border-slate-600 hover:text-slate-400"
                                )}
                            >
                                QUIT (Don't)
                            </button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium text-slate-300">Sub-Tasks (Mini-Checklist)</label>
                            <button
                                type="button"
                                onClick={() => setSubTasks([...subTasks, { id: crypto.randomUUID(), name: '', completed: false }])}
                                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-wider flex items-center gap-1"
                            >
                                <Plus className="w-3.5 h-3.5" /> Add
                            </button>
                        </div>

                        <div className="space-y-2">
                            {subTasks.map((st, index) => (
                                <div key={st.id} className="flex items-center gap-2 animate-in slide-in-from-left-2 duration-200">
                                    <div className="flex flex-col gap-0.5">
                                        <button
                                            type="button"
                                            disabled={index === 0}
                                            onClick={() => {
                                                const newST = [...subTasks];
                                                [newST[index], newST[index - 1]] = [newST[index - 1], newST[index]];
                                                setSubTasks(newST);
                                            }}
                                            className="p-0.5 text-slate-500 hover:text-indigo-400 disabled:opacity-0 transition-colors"
                                        >
                                            <ChevronUp className="w-3 h-3" />
                                        </button>
                                        <button
                                            type="button"
                                            disabled={index === subTasks.length - 1}
                                            onClick={() => {
                                                const newST = [...subTasks];
                                                [newST[index], newST[index + 1]] = [newST[index + 1], newST[index]];
                                                setSubTasks(newST);
                                            }}
                                            className="p-0.5 text-slate-500 hover:text-indigo-400 disabled:opacity-0 transition-colors"
                                        >
                                            <ChevronDown className="w-3 h-3" />
                                        </button>
                                    </div>
                                    <input
                                        type="text"
                                        value={st.name}
                                        onChange={(e) => {
                                            const newST = [...subTasks];
                                            newST[index].name = e.target.value;
                                            setSubTasks(newST);
                                        }}
                                        placeholder={`Step ${index + 1}`}
                                        className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setSubTasks(subTasks.filter((_, i) => i !== index))}
                                        className="p-2 text-slate-500 hover:text-rose-400 transition-colors"
                                        title="Delete Sub-task"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                            {subTasks.length === 0 && (
                                <p className="text-xs text-slate-600 italic">No sub-tasks. Habit completion is independent.</p>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-300">Section</label>
                        {isCreatingSection ? (
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newSectionName}
                                    onChange={(e) => setNewSectionName(e.target.value)}
                                    placeholder="New Section Name"
                                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setIsCreatingSection(false)}
                                    className="px-3 py-2 text-xs font-bold text-slate-400 hover:text-white uppercase tracking-wider"
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <div className="flex gap-2">
                                <select
                                    value={sectionId}
                                    onChange={(e) => setSectionId(e.target.value)}
                                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-sm"
                                >
                                    <option value="">General (No Section)</option>
                                    {sections.map((s) => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    onClick={() => setIsCreatingSection(true)}
                                    className="px-3 py-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-wider"
                                >
                                    + New
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-3 py-2 cursor-pointer group" onClick={() => setHasReward(!hasReward)}>
                        <div className={cn(
                            "w-6 h-6 rounded border flex items-center justify-center transition-colors",
                            hasReward ? "bg-indigo-500 border-indigo-500" : "border-slate-600 group-hover:border-slate-400"
                        )}>
                            {hasReward && <div className="w-2.5 h-2.5 bg-white rounded-sm" />}
                        </div>
                        <span className="text-slate-300 font-medium">Add Reward Contract</span>
                    </div>

                    {hasReward && (
                        <div className="space-y-4 p-5 bg-indigo-500/5 rounded-2xl border border-indigo-500/20 animate-in slide-in-from-top-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-indigo-300">Target Streak (Days)</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={targetStreak}
                                    onChange={(e) => setTargetStreak(parseInt(e.target.value) || 0)}
                                    className="w-full bg-slate-800/50 border border-indigo-500/30 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    required={hasReward}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-indigo-300">Reward Prize</label>
                                <input
                                    type="text"
                                    value={prizeText}
                                    onChange={(e) => setPrizeText(e.target.value)}
                                    placeholder="e.g. Buy that new game"
                                    className="w-full bg-slate-800/50 border border-indigo-500/30 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                                    required={hasReward}
                                />
                            </div>
                        </div>
                    )}

                    <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 text-slate-400 hover:text-white font-medium transition-colors rounded-xl"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!name.trim() || (hasReward && (!prizeText.trim() || targetStreak <= 0))}
                            className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/20"
                        >
                            {habit ? 'Save Changes' : 'Start Tracking'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
