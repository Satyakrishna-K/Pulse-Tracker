import { useState } from 'react';
import { Flame, Trophy, Check, Trash2, Edit2, X, ChevronUp, ChevronDown } from 'lucide-react';
import type { Habit } from '../store/useHabitStore';
import { useHabitStore } from '../store/useHabitStore';
import { cn } from '../lib/utils';

export function HabitItem({ habit, onEdit, onMoveUp, onMoveDown }: {
    habit: Habit,
    onEdit: () => void,
    onMoveUp: () => void,
    onMoveDown: () => void
}) {
    const toggleHabit = useHabitStore(state => state.toggleHabit);
    const toggleSubTask = useHabitStore(state => state.toggleSubTask);
    const deleteHabit = useHabitStore(state => state.deleteHabit);
    const [isDeleting, setIsDeleting] = useState(false);

    const progressPercent = habit.reward_contract
        ? Math.min(100, (habit.current_streak / habit.reward_contract.target_streak) * 100)
        : 0;

    const allSubTasksDone = habit.subTasks && habit.subTasks.length > 0
        ? habit.subTasks.every(st => st.completed)
        : true;

    return (
        <div className="bg-slate-800/40 rounded-2xl border border-slate-700/50 p-5 relative overflow-hidden group hover:border-slate-600 transition-colors shadow-sm">
            {/* Background Progress Bar for Reward Contracts */}
            {habit.reward_contract && (
                <div
                    className={cn(
                        "absolute left-0 top-0 bottom-0 transition-all duration-700 ease-out z-0",
                        habit.type === 'positive' ? "bg-indigo-500/10" : "bg-rose-500/10"
                    )}
                    style={{ width: `${progressPercent}%` }}
                />
            )}

            <div className="relative z-10 flex items-center gap-5">
                {/* Checkbox / Reset Button */}
                <button
                    onClick={() => toggleHabit(habit.id)}
                    disabled={!allSubTasksDone && !habit.checked_status}
                    className={cn(
                        "w-10 h-10 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300",
                        habit.type === 'positive'
                            ? (habit.checked_status
                                ? "bg-indigo-500 border-indigo-500 shadow-lg shadow-indigo-500/20"
                                : "border-slate-600 hover:border-slate-400 disabled:opacity-30 disabled:hover:border-slate-600")
                            : (habit.checked_status
                                ? "bg-rose-500 border-rose-500 shadow-lg shadow-rose-500/20"
                                : "border-slate-600 hover:border-rose-400/50 hover:bg-rose-500/5 disabled:opacity-30 disabled:hover:border-slate-600")
                    )}
                    title={
                        !allSubTasksDone && !habit.checked_status
                            ? "Complete all sub-tasks first"
                            : (habit.type === 'positive' ? 'Mark Completed' : 'Slipped Up / Reset')
                    }
                >
                    {habit.type === 'positive' ? (
                        <Check className={cn("w-5 h-5 transition-all", habit.checked_status ? "opacity-100 text-white scale-110" : "opacity-0 scale-50")} />
                    ) : (
                        <X className={cn("w-5 h-5 transition-all text-rose-400", habit.checked_status ? "text-white scale-110" : "opacity-40 group-hover:opacity-100")} />
                    )}
                </button>

                {/* Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                        <h3 className={cn(
                            "text-xl font-semibold truncate transition-colors duration-300",
                            habit.checked_status ? "text-slate-300 line-through decoration-slate-500/50" : "text-slate-50"
                        )}>
                            {habit.name}
                        </h3>

                        {/* Actions Next to Name */}
                        {isDeleting ? (
                            <div className="flex items-center gap-1 opacity-100 transition-opacity">
                                <span className="text-xs text-red-400 font-medium mr-1 uppercase tracking-wider">Sure?</span>
                                <button
                                    onClick={(e) => { e.stopPropagation(); deleteHabit(habit.id); }}
                                    className="p-1 text-white bg-red-500/80 hover:bg-red-500 rounded transition-all"
                                    title="Confirm Delete"
                                >
                                    <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setIsDeleting(false); }}
                                    className="p-1 text-slate-400 hover:bg-slate-700/50 rounded transition-all"
                                    title="Cancel"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={(e) => { e.stopPropagation(); onMoveUp(); }}
                                    className="p-1 text-slate-500 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all"
                                    title="Move Up"
                                >
                                    <ChevronUp className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onMoveDown(); }}
                                    className="p-1 text-slate-500 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all"
                                    title="Move Down"
                                >
                                    <ChevronDown className="w-4 h-4" />
                                </button>
                                <div className="w-px h-3 bg-slate-700/50 mx-1" />
                                <button
                                    onClick={(e) => { e.stopPropagation(); onEdit(); }}
                                    className="p-1.5 text-slate-500 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all"
                                    title="Edit Habit"
                                >
                                    <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setIsDeleting(true); }}
                                    className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                    title="Delete Habit"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        )}
                    </div>

                    {habit.reward_contract && (
                        <p className="text-sm mt-1 flex items-center gap-2">
                            <span className="text-indigo-300/80">Goal: {habit.reward_contract.target_streak} Days</span>
                            <span className="text-slate-600">•</span>
                            <span className={cn("font-medium", habit.reward_unlocked ? "text-amber-400 uppercase tracking-wide font-bold" : "text-slate-400")}>
                                {habit.reward_unlocked ? `UNLOCKED: ${habit.reward_contract.prize_text}` : `Prize: ${habit.reward_contract.prize_text}`}
                            </span>
                        </p>
                    )}

                    {/* Sub-Tasks Checklist */}
                    {habit.subTasks && habit.subTasks.length > 0 && (
                        <div className="mt-3 space-y-1.5 border-t border-slate-700/30 pt-3">
                            {habit.subTasks.map(st => (
                                <button
                                    key={st.id}
                                    onClick={(e) => { e.stopPropagation(); toggleSubTask(habit.id, st.id); }}
                                    className="flex items-center gap-2.5 group/st w-full text-left"
                                >
                                    <div className={cn(
                                        "w-4 h-4 rounded border flex items-center justify-center transition-all duration-200",
                                        st.completed
                                            ? "bg-indigo-500/80 border-indigo-500/50"
                                            : "border-slate-600 group-hover/st:border-slate-500"
                                    )}>
                                        {st.completed && <Check className="w-2.5 h-2.5 text-white" />}
                                    </div>
                                    <span className={cn(
                                        "text-xs transition-all duration-200",
                                        st.completed ? "text-slate-500 line-through" : "text-slate-400"
                                    )}>
                                        {st.name}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Stats */}
                <div className="flex items-center gap-5 flex-shrink-0">
                    <div className="flex flex-col items-center justify-center min-w-[3rem]" title="Current Streak">
                        <Flame className={cn("w-6 h-6 mb-1 transition-colors", habit.current_streak > 0 ? "text-orange-500 fill-orange-500/20" : "text-slate-600")} />
                        <span className="font-mono text-lg font-bold leading-none">
                            {habit.current_streak}
                        </span>
                    </div>

                    <div className="flex flex-col items-center justify-center min-w-[3rem] border-l border-slate-700 pl-5" title="Personal Best">
                        <Trophy className="w-5 h-5 mb-1 text-amber-500/50" />
                        <span className="font-mono text-sm font-bold text-slate-400 leading-none">
                            {habit.max_streak}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
