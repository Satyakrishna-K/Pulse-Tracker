import { useState } from 'react';
import { ArrowLeft, Edit2, Plus, Trash2, Target, Hash, Trophy } from 'lucide-react';
import type { XPMilestone } from '../store/useHabitStore';
import { useHabitStore } from '../store/useHabitStore';
import { cn } from '../lib/utils';
import { MilestoneModal } from './MilestoneModal';

export function XPVault({ onBack }: { onBack: () => void }) {
    const milestones = useHabitStore((state) => state.xpMilestones);
    const deleteMilestone = useHabitStore((state) => state.deleteMilestone);
    const habits = useHabitStore((state) => state.habits);

    const [editingMilestone, setEditingMilestone] = useState<XPMilestone | null | undefined>(undefined);

    const openCreateModal = () => setEditingMilestone(null);
    const openEditModal = (m: XPMilestone) => setEditingMilestone(m);
    const closeModal = () => setEditingMilestone(undefined);

    const getLinkedItemsCount = (m: XPMilestone) => {
        return (m.linkedHabitIds?.length || 0) + (m.linkedSectionIds?.length || 0);
    };

    const getQuestProgress = (m: XPMilestone) => {
        if (m.unlocked) return 100;

        const relevantHabits = habits.filter(h =>
            (m.linkedHabitIds || []).includes(h.id) ||
            (h.sectionId && (m.linkedSectionIds || []).includes(h.sectionId))
        );

        if (relevantHabits.length === 0) return 0;

        const avgStreak = relevantHabits.reduce((acc, h) => acc + h.current_streak, 0) / relevantHabits.length;
        return Math.min(100, Math.round((avgStreak / (m.target_streak || 30)) * 100));
    };

    return (
        <div className="min-h-screen bg-slate-900 animate-in slide-in-from-bottom-8 duration-300 pb-32">
            <header className="flex items-center justify-between py-6 px-4 md:px-8 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-300">
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div>
                        <h2 className="text-2xl font-black text-amber-500 tracking-tight flex items-center gap-3">
                            Global XP Vault
                        </h2>
                        <p className="text-sm text-slate-400 font-medium">Design and launch your own habit Quests.</p>
                    </div>
                </div>

                <button
                    onClick={openCreateModal}
                    className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-900 px-5 py-2.5 rounded-2xl font-black text-sm transition-all shadow-lg shadow-amber-500/20"
                >
                    <Plus className="w-4 h-4" />
                    NEW QUEST
                </button>
            </header>

            <div className="p-4 md:p-8 space-y-6 max-w-4xl mx-auto">
                {milestones.length === 0 && (
                    <div className="text-center py-20 opacity-20">
                        <Target className="w-20 h-20 mx-auto mb-4" />
                        <p className="text-xl font-bold">No Mega-Contracts active.</p>
                    </div>
                )}

                {milestones.map((m) => (
                    <div key={m.id} className={cn(
                        "group p-6 rounded-[2rem] border transition-all flex flex-col gap-6 relative overflow-hidden",
                        m.unlocked
                            ? "bg-amber-500/10 border-amber-500/30 shadow-[0_0_40px_rgba(245,158,11,0.05)]"
                            : "bg-slate-800/20 border-slate-700/50"
                    )}>
                        {/* Background Progress Bar */}
                        {!m.unlocked && (
                            <div
                                className="absolute left-0 bottom-0 top-0 bg-amber-500/5 transition-all duration-1000 z-0"
                                style={{ width: `${getQuestProgress(m)}%` }}
                            />
                        )}

                        <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start md:items-center">
                            <div className="flex-1 space-y-3">
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h3 className="text-2xl font-black text-white tracking-tight">{m.title}</h3>
                                    {m.unlocked ? (
                                        <span className="px-3 py-1 bg-amber-500 text-slate-900 text-[10px] font-black uppercase tracking-widest rounded-full">Unlocked</span>
                                    ) : (
                                        <span className="px-3 py-1 bg-slate-800 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-slate-700">
                                            {m.target_streak}d Target
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="flex items-center gap-2">
                                        <div className="text-sm font-bold text-slate-400 uppercase tracking-widest">Reward</div>
                                        <div className={cn("font-black text-xl", m.unlocked ? "text-amber-400" : "text-slate-300")}>
                                            {m.prize_text}
                                        </div>
                                    </div>

                                    {getLinkedItemsCount(m) > 0 && (
                                        <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                                            <Hash className="w-3.5 h-3.5 text-indigo-400" />
                                            <span className="text-xs font-black text-indigo-400 uppercase tracking-widest">{getLinkedItemsCount(m)} Linked</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-3 self-end md:self-center">
                                {m.isCustom && (
                                    <>
                                        <button
                                            onClick={() => openEditModal(m)}
                                            className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-2xl text-slate-400 hover:text-white transition-all shadow-lg"
                                        >
                                            <Edit2 className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => deleteMilestone(m.id)}
                                            className="p-3 bg-rose-500/10 hover:bg-rose-500 border border-rose-500/20 hover:border-rose-500 rounded-2xl text-rose-500 hover:text-white transition-all shadow-lg"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </>
                                )}
                                <div className={cn(
                                    "w-16 h-16 rounded-3xl flex items-center justify-center shrink-0 border border-slate-700/50 shadow-inner overflow-hidden",
                                    m.unlocked ? "bg-amber-500 ring-4 ring-amber-500/20" : "bg-slate-800"
                                )}>
                                    {m.unlocked ? (
                                        <Trophy className="w-8 h-8 text-slate-900" />
                                    ) : (
                                        <div className="text-lg font-black text-slate-700">{getQuestProgress(m)}%</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {editingMilestone !== undefined && (
                <MilestoneModal
                    onClose={closeModal}
                    milestone={editingMilestone || undefined}
                />
            )}
        </div>
    );
}

