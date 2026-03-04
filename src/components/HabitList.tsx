import { useState } from 'react';
import { useHabitStore, type Habit } from '../store/useHabitStore';
import { HabitItem } from './HabitItem';
import { Edit2, Trash2, Check, X, ChevronUp, ChevronDown } from 'lucide-react';

export function HabitList({ onEditHabit }: { onEditHabit: (habit: Habit) => void }) {
    const habits = useHabitStore((state) => state.habits);
    const sections = useHabitStore((state) => state.sections);
    const updateSection = useHabitStore((state) => state.updateSection);
    const deleteSection = useHabitStore((state) => state.deleteSection);
    const reorderHabit = useHabitStore((state) => state.reorderHabit);
    const reorderSection = useHabitStore((state) => state.reorderSection);

    const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
    const [deletingSectionId, setDeletingSectionId] = useState<string | null>(null);
    const [editValue, setEditValue] = useState("");

    const startEditing = (id: string, name: string) => {
        setEditingSectionId(id);
        setEditValue(name);
    };

    const saveEdit = (id: string) => {
        if (editValue.trim()) {
            updateSection(id, editValue.trim());
        }
        setEditingSectionId(null);
    };

    const renderHabitList = (habitItems: Habit[]) => {
        const sortedHabits = [...habitItems].sort((a, b) => (a.order || 0) - (b.order || 0));
        return (
            <div className="space-y-4">
                {sortedHabits.map(habit => (
                    <HabitItem
                        key={habit.id}
                        habit={habit}
                        onEdit={() => onEditHabit(habit)}
                        onMoveUp={() => reorderHabit(habit.id, 'up')}
                        onMoveDown={() => reorderHabit(habit.id, 'down')}
                    />
                ))}
            </div>
        );
    };

    if (habits.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-16 text-slate-500 mt-10 border-2 border-dashed border-slate-700/50 rounded-3xl mx-4 md:mx-8 bg-slate-800/20">
                <p className="text-xl font-semibold text-slate-300 mb-2">No habits tracked yet.</p>
                <p className="text-base">Click the + button below to start building your streak.</p>
            </div>
        );
    }

    return (
        <div className="space-y-10 pt-8 px-4 md:px-8 pb-40 max-w-5xl mx-auto">
            <div className="space-y-6">
                {[...sections].sort((a, b) => a.order - b.order).map(section => {
                    const sectionHabits = habits.filter(h => h.sectionId === section.id);
                    if (sectionHabits.length === 0) return null;

                    return (
                        <div key={section.id} className="group/section">
                            {/* Section Header */}
                            <div className="flex items-center gap-4 mb-3 px-2">
                                {editingSectionId === section.id ? (
                                    <div className="flex items-center gap-2 flex-1">
                                        <input
                                            autoFocus
                                            type="text"
                                            value={editValue}
                                            onChange={(e) => setEditValue(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') saveEdit(section.id);
                                                if (e.key === 'Escape') setEditingSectionId(null);
                                            }}
                                            className="bg-slate-800 border-b-2 border-indigo-500 px-2 py-1 text-slate-100 outline-none w-full"
                                        />
                                        <button onClick={() => saveEdit(section.id)} className="p-1 text-emerald-400 hover:bg-emerald-400/10 rounded-lg">
                                            <Check className="w-4 h-4" />
                                        </button>
                                        <button onClick={() => setEditingSectionId(null)} className="p-1 text-rose-400 hover:bg-rose-400/10 rounded-lg">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <h2 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">
                                            {section.name}
                                        </h2>
                                        <div className="h-px bg-slate-800 flex-1" />

                                        {deletingSectionId === section.id ? (
                                            <div className="flex items-center gap-1 opacity-100 transition-opacity">
                                                <span className="text-xs text-red-400 font-medium mr-1 tracking-wider uppercase">Sure?</span>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); deleteSection(section.id); setDeletingSectionId(null); }}
                                                    className="p-1 text-white bg-red-500/80 hover:bg-red-500 rounded transition-all"
                                                    title="Confirm Delete"
                                                >
                                                    <Check className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setDeletingSectionId(null); }}
                                                    className="p-1 text-slate-400 hover:bg-slate-700/50 rounded transition-all"
                                                    title="Cancel"
                                                >
                                                    <X className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1 opacity-0 group-hover/section:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => reorderSection(section.id, 'up')}
                                                    className="p-1 text-slate-600 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all"
                                                    title="Move Up"
                                                >
                                                    <ChevronUp className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => reorderSection(section.id, 'down')}
                                                    className="p-1 text-slate-600 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all"
                                                    title="Move Down"
                                                >
                                                    <ChevronDown className="w-4 h-4" />
                                                </button>
                                                <div className="w-px h-3 bg-slate-800 mx-1" />
                                                <button
                                                    onClick={() => startEditing(section.id, section.name)}
                                                    className="p-1.5 text-slate-600 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all"
                                                    title="Rename Section"
                                                >
                                                    <Edit2 className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setDeletingSectionId(section.id); }}
                                                    className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                                    title="Delete Section"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                            {renderHabitList(sectionHabits)}
                        </div>
                    );
                })}

                {/* General Section */}
                {habits.some(h => !h.sectionId) && (
                    <div className="group/section">
                        <div className="flex items-center gap-4 mb-3 px-2">
                            <h2 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">
                                General
                            </h2>
                            <div className="h-px bg-slate-800 flex-1" />
                        </div>
                        {renderHabitList(habits.filter(h => !h.sectionId))}
                    </div>
                )}
            </div>
        </div>
    );
}
