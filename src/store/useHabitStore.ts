import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { differenceInCalendarDays, startOfToday, formatISO, parseISO, addDays } from 'date-fns';

export type SubTask = {
    id: string;
    name: string;
    completed: boolean;
};

export type RewardContract = {
    target_streak: number;
    prize_text: string;
};

export type Section = {
    id: string;
    name: string;
    order: number;
};

export type Habit = {
    id: string;
    name: string;
    type: 'positive' | 'negative';
    sectionId?: string;
    current_streak: number;
    max_streak: number;
    checked_status: boolean;
    reward_contract?: RewardContract;
    reward_unlocked: boolean;
    history: string[]; // ISO Dates of checking
    order: number;
    subTasks?: SubTask[];
};

export type XPMilestone = {
    id: string;
    title: string;
    prize_text: string;
    target_streak: number;
    linkedHabitIds: string[];
    linkedSectionIds: string[];
    unlocked: boolean;
    isCustom: boolean;
};

export type Moment = {
    id: string;
    text: string;
    date: string; // ISO date string
};

type HabitState = {
    habits: Habit[];
    sections: Section[];
    grace_day_balance: number;
    lastOpenedDate: string | null;
    xpMilestones: XPMilestone[];
    recentlyUnlockedMilestoneId: string | null;
    moments: Moment[];
    completionStreak: number;
    maxCompletionStreak: number;
    graceHistory: string[];

    // Actions
    addHabit: (name: string, type: 'positive' | 'negative', sectionId?: string, rewardContract?: RewardContract, subTasks?: SubTask[]) => void;
    updateHabit: (id: string, updates: Partial<Omit<Habit, 'id'>>) => void;
    toggleHabit: (id: string) => void;
    deleteHabit: (id: string) => void;
    addSection: (name: string) => string;
    deleteSection: (id: string) => void;
    updateSection: (id: string, name: string) => void;
    reorderHabit: (id: string, direction: 'up' | 'down') => void;
    reorderSection: (id: string, direction: 'up' | 'down') => void;
    reorderSubTask: (habitId: string, subTaskId: string, direction: 'up' | 'down') => void;
    toggleSubTask: (habitId: string, subTaskId: string) => void;
    updateMilestone: (id: string, updates: Partial<Pick<XPMilestone, 'prize_text' | 'title' | 'target_streak' | 'linkedHabitIds' | 'linkedSectionIds'>>) => void;
    addMilestone: (title: string, prize: string, targetStreak: number, habitIds: string[], sectionIds: string[]) => void;
    deleteMilestone: (id: string) => void;
    clearRecentlyUnlocked: () => void;
    addMoment: (text: string) => void;
    deleteMoment: (id: string) => void;
    processMidnightWatcher: (simulatedDate?: Date) => void;
};

export const useHabitStore = create<HabitState>()(
    persist(
        (set, get) => ({
            habits: [],
            sections: [],
            grace_day_balance: 0,
            lastOpenedDate: null,
            xpMilestones: [],
            recentlyUnlockedMilestoneId: null,
            moments: [],
            completionStreak: 0,
            maxCompletionStreak: 0,
            graceHistory: [],

            addHabit: (name, type, sectionId, rewardContract, subTasks) => set((state) => {
                const sameSectionHabits = state.habits.filter(h => h.sectionId === sectionId);
                const maxOrder = sameSectionHabits.length > 0
                    ? Math.max(...sameSectionHabits.map(h => h.order))
                    : -1;

                return {
                    habits: [
                        ...state.habits,
                        {
                            id: crypto.randomUUID(),
                            name,
                            type,
                            sectionId,
                            current_streak: 0,
                            max_streak: 0,
                            checked_status: false,
                            history: [],
                            reward_contract: rewardContract,
                            reward_unlocked: false,
                            order: maxOrder + 1,
                            subTasks: subTasks || []
                        }
                    ]
                };
            }),

            updateHabit: (id, updates) => set((state) => ({
                habits: state.habits.map(h => {
                    if (h.id !== id) return h;
                    const newHabit = { ...h, ...updates };
                    // Recalculate reward_unlocked if reward_contract was updated
                    if (newHabit.reward_contract) {
                        newHabit.reward_unlocked = newHabit.current_streak >= newHabit.reward_contract.target_streak;
                    }
                    return newHabit;
                })
            })),

            addSection: (name) => {
                const id = crypto.randomUUID();
                set((state) => {
                    const maxOrder = state.sections.length > 0
                        ? Math.max(...state.sections.map(s => s.order))
                        : -1;
                    return {
                        sections: [...state.sections, { id, name, order: maxOrder + 1 }]
                    };
                });
                return id;
            },

            deleteSection: (id) => set((state) => ({
                sections: state.sections.filter(s => s.id !== id),
                habits: state.habits.map(h => h.sectionId === id ? { ...h, sectionId: undefined } : h),
                // Clean up any milestones linked to this section
                xpMilestones: state.xpMilestones.map(m => ({
                    ...m,
                    linkedSectionIds: m.linkedSectionIds.filter(sid => sid !== id)
                }))
            })),

            updateSection: (id, name) => set((state) => ({
                sections: state.sections.map(s => s.id === id ? { ...s, name } : s)
            })),

            reorderHabit: (id, direction) => set((state) => {
                const habit = state.habits.find(h => h.id === id);
                if (!habit) return state;

                const siblings = state.habits
                    .filter(h => h.sectionId === habit.sectionId)
                    .sort((a, b) => a.order - b.order);

                const currentIndex = siblings.findIndex(h => h.id === id);
                const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

                if (newIndex < 0 || newIndex >= siblings.length) return state;

                const otherHabit = siblings[newIndex];

                return {
                    habits: state.habits.map(h => {
                        if (h.id === id) return { ...h, order: otherHabit.order };
                        if (h.id === otherHabit.id) return { ...h, order: habit.order };
                        return h;
                    })
                };
            }),

            reorderSection: (id, direction) => set((state) => {
                const sortedSections = [...state.sections].sort((a, b) => a.order - b.order);
                const currentIndex = sortedSections.findIndex(s => s.id === id);
                const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

                if (newIndex < 0 || newIndex >= sortedSections.length) return state;

                const currentSection = sortedSections[currentIndex];
                const otherSection = sortedSections[newIndex];

                return {
                    sections: state.sections.map(s => {
                        if (s.id === id) return { ...s, order: otherSection.order };
                        if (s.id === otherSection.id) return { ...s, order: currentSection.order };
                        return s;
                    })
                };
            }),

            toggleSubTask: (habitId, subTaskId) => set((state) => {
                const todayStr = formatISO(startOfToday(), { representation: 'date' });

                const newHabits = state.habits.map(h => {
                    if (h.id !== habitId) return h;

                    const newSubTasks = h.subTasks?.map(st =>
                        st.id === subTaskId ? { ...st, completed: !st.completed } : st
                    );

                    const allDone = newSubTasks?.every(st => st.completed) ?? false;

                    // If all sub-tasks were done and we now unchecked one, and the habit was checked, uncheck it.
                    if (!allDone && h.checked_status) {
                        let newStreak = h.current_streak;
                        let newHistory = h.history.filter(d => d !== todayStr);
                        if (h.type === 'positive') {
                            newStreak = Math.max(0, newStreak - 1);
                        }
                        return {
                            ...h,
                            subTasks: newSubTasks,
                            checked_status: false,
                            current_streak: newStreak,
                            history: newHistory
                        };
                    }

                    // If all sub-tasks are now done and it wasn't checked, auto-check it.
                    if (allDone && !h.checked_status) {
                        let newStreak = h.current_streak;
                        let newHistory = [...h.history];

                        if (h.type === 'positive') {
                            newStreak += 1;
                            if (!newHistory.includes(todayStr)) {
                                newHistory.push(todayStr);
                            }
                        } else {
                            // Negative: Slip up
                            newStreak = 0;
                            newHistory = newHistory.filter(d => d !== todayStr);
                        }

                        const maxStreak = Math.max(h.max_streak, newStreak);
                        const rewardUnlocked = !!(h.reward_contract && newStreak >= h.reward_contract.target_streak);

                        return {
                            ...h,
                            subTasks: newSubTasks,
                            checked_status: true,
                            current_streak: newStreak,
                            max_streak: maxStreak,
                            history: newHistory,
                            reward_unlocked: rewardUnlocked
                        };
                    }

                    return { ...h, subTasks: newSubTasks };
                });

                return {
                    habits: newHabits
                };
            }),

            reorderSubTask: (habitId, subTaskId, direction) => set((state) => ({
                habits: state.habits.map(h => {
                    if (h.id !== habitId || !h.subTasks) return h;
                    const currentIndex = h.subTasks.findIndex(st => st.id === subTaskId);
                    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
                    if (newIndex < 0 || newIndex >= h.subTasks.length) return h;

                    const newSubTasks = [...h.subTasks];
                    [newSubTasks[currentIndex], newSubTasks[newIndex]] = [newSubTasks[newIndex], newSubTasks[currentIndex]];
                    return { ...h, subTasks: newSubTasks };
                })
            })),

            toggleHabit: (id) => set((state) => {
                const todayStr = formatISO(startOfToday(), { representation: 'date' });

                const newHabits = state.habits.map(h => {
                    if (h.id !== id) return h;

                    let willBeChecked = !h.checked_status;

                    // If turning ON, check sub-tasks
                    if (willBeChecked && h.subTasks && h.subTasks.length > 0) {
                        const allDone = h.subTasks.every(st => st.completed);
                        if (!allDone) return h; // Block completion
                    }

                    let newStreak = h.current_streak;
                    let newHistory = [...h.history];

                    if (h.type === 'positive') {
                        if (willBeChecked) {
                            newStreak += 1;
                            newHistory.push(todayStr);
                        } else {
                            // Revert check
                            newStreak = Math.max(0, newStreak - 1);
                            newHistory = newHistory.filter(d => d !== todayStr);
                        }
                    } else {
                        // Negative habit: Toggle means "Reset / Slipped Up"
                        if (willBeChecked) {
                            newStreak = 0;
                            newHistory = newHistory.filter(d => d !== todayStr);
                        }
                    }

                    let maxStreak = Math.max(h.max_streak, newStreak);
                    let rewardUnlocked = !!(h.reward_contract && newStreak >= h.reward_contract.target_streak);

                    return {
                        ...h,
                        checked_status: willBeChecked,
                        current_streak: newStreak,
                        max_streak: maxStreak,
                        reward_unlocked: rewardUnlocked,
                        history: newHistory
                    };
                });

                let newlyUnlockedId: string | null = state.recentlyUnlockedMilestoneId;

                // Check overall milestone logic (The "Quest" Engine)
                const newMilestones = state.xpMilestones.map(m => {
                    if (m.unlocked) return m;

                    let isUnlocked = false;

                    if (m.linkedHabitIds.length === 0 && m.linkedSectionIds.length === 0) {
                        if (m.id === '1') {
                            isUnlocked = newHabits.some(h => h.current_streak >= m.target_streak);
                        } else if (m.id === '2') {
                            isUnlocked = newHabits.filter(h => h.current_streak >= m.target_streak).length >= 3;
                        }
                    } else {
                        const relevantHabits = newHabits.filter(h =>
                            m.linkedHabitIds.includes(h.id) ||
                            (h.sectionId && m.linkedSectionIds.includes(h.sectionId))
                        );

                        if (relevantHabits.length > 0) {
                            isUnlocked = relevantHabits.every(h => h.current_streak >= m.target_streak);
                        }
                    }

                    if (isUnlocked && !m.unlocked) {
                        newlyUnlockedId = m.id;
                    }

                    return { ...m, unlocked: isUnlocked };
                });

                return {
                    habits: newHabits,
                    xpMilestones: newMilestones,
                    recentlyUnlockedMilestoneId: newlyUnlockedId
                };
            }),

            deleteHabit: (id) => set((state) => ({
                habits: state.habits.filter(h => h.id !== id),
                // Clean up any milestones linked to this habit
                xpMilestones: state.xpMilestones.map(m => ({
                    ...m,
                    linkedHabitIds: m.linkedHabitIds.filter(hid => hid !== id)
                }))
            })),

            updateMilestone: (id, updates) => set((state) => ({
                xpMilestones: state.xpMilestones.map(m => m.id === id ? { ...m, ...updates } : m)
            })),

            addMilestone: (title, prize, targetStreak, habitIds, sectionIds) => set((state) => ({
                xpMilestones: [
                    ...state.xpMilestones,
                    {
                        id: crypto.randomUUID(),
                        title,
                        prize_text: prize,
                        target_streak: targetStreak,
                        linkedHabitIds: habitIds,
                        linkedSectionIds: sectionIds,
                        unlocked: false,
                        isCustom: true
                    }
                ]
            })),

            deleteMilestone: (id) => set((state) => ({
                xpMilestones: state.xpMilestones.filter(m => m.id !== id)
            })),

            clearRecentlyUnlocked: () => set({ recentlyUnlockedMilestoneId: null }),

            addMoment: (text) => set((state) => ({
                moments: [
                    {
                        id: crypto.randomUUID(),
                        text,
                        date: new Date().toISOString()
                    },
                    ...state.moments
                ]
            })),

            deleteMoment: (id) => set((state) => ({
                moments: state.moments.filter(m => m.id !== id)
            })),

            processMidnightWatcher: (simulatedDate) => {
                const state = get();
                const targetDate = simulatedDate || startOfToday();
                const currentDateStr = formatISO(targetDate, { representation: 'date' });

                if (!state.lastOpenedDate) {
                    set({ lastOpenedDate: currentDateStr });
                    return;
                }

                const daysPassed = differenceInCalendarDays(
                    parseISO(currentDateStr),
                    parseISO(state.lastOpenedDate)
                );

                if (daysPassed > 0) {
                    let currentGraceDays = state.grace_day_balance;
                    const localGraceHistory = [...state.graceHistory];

                    const newHabits = state.habits.map(habit => {
                        let streak = habit.current_streak;
                        let newHistory = [...habit.history];

                        // Process day by day for historical accuracy
                        for (let i = 1; i <= daysPassed; i++) {
                            const dateOfProcessedDay = formatISO(
                                addDays(parseISO(state.lastOpenedDate as string), i),
                                { representation: 'date' }
                            );

                            if (habit.type === 'positive') {
                                // Day 1: Transition from the last known state.
                                if (i === 1) {
                                    if (!habit.checked_status) {
                                        if (currentGraceDays > 0) {
                                            currentGraceDays -= 1;
                                            localGraceHistory.push(dateOfProcessedDay);
                                        } else {
                                            streak = 0;
                                        }
                                    }
                                } else {
                                    // Days > 1: Missed days
                                    if (currentGraceDays > 0) {
                                        currentGraceDays -= 1;
                                        localGraceHistory.push(dateOfProcessedDay);
                                    } else {
                                        streak = 0;
                                    }
                                }
                            } else {
                                // Negative habit: Success if no slip yesterday
                                if (i === 1) {
                                    if (!habit.checked_status) {
                                        streak += 1;
                                        newHistory.push(dateOfProcessedDay);
                                    }
                                } else {
                                    streak += 1;
                                    newHistory.push(dateOfProcessedDay);
                                }
                            }
                        }

                        return {
                            ...habit,
                            current_streak: streak,
                            max_streak: Math.max(habit.max_streak, streak),
                            checked_status: false,
                            subTasks: habit.subTasks?.map(st => ({ ...st, completed: false })),
                            history: newHistory,
                            reward_unlocked: habit.reward_contract ? streak >= habit.reward_contract.target_streak : false
                        };
                    });

                    let newCompletionStreak = state.completionStreak;
                    let newMaxCompletionStreak = state.maxCompletionStreak;

                    for (let i = 1; i <= daysPassed; i++) {
                        const wasPerfect = i === 1 && state.habits.every(h =>
                            h.type === 'negative' || (h.type === 'positive' && h.checked_status)
                        );

                        if (wasPerfect) {
                            newCompletionStreak += 1;
                            if (newCompletionStreak > 0 && newCompletionStreak % 14 === 0) {
                                currentGraceDays += 1;
                            }
                        } else {
                            newCompletionStreak = 0;
                        }
                        newMaxCompletionStreak = Math.max(newMaxCompletionStreak, newCompletionStreak);
                    }

                    set({
                        habits: newHabits,
                        grace_day_balance: currentGraceDays,
                        lastOpenedDate: currentDateStr,
                        completionStreak: newCompletionStreak,
                        maxCompletionStreak: newMaxCompletionStreak,
                        graceHistory: localGraceHistory
                    });

                    // Update milestones
                    set((state) => {
                        let newlyUnlockedId: string | null = state.recentlyUnlockedMilestoneId;
                        const milestones = state.xpMilestones.map(m => {
                            if (m.unlocked) return m;
                            let isUnlocked = false;

                            if (m.linkedHabitIds.length === 0 && m.linkedSectionIds.length === 0) {
                                if (m.id === '1') {
                                    isUnlocked = newHabits.some(h => h.current_streak >= m.target_streak);
                                } else if (m.id === '2') {
                                    isUnlocked = newHabits.filter(h => h.current_streak >= m.target_streak).length >= 3;
                                }
                            } else {
                                const relevantHabits = newHabits.filter(h =>
                                    m.linkedHabitIds.includes(h.id) ||
                                    (h.sectionId && m.linkedSectionIds.includes(h.sectionId))
                                );
                                if (relevantHabits.length > 0) {
                                    isUnlocked = relevantHabits.every(h => h.current_streak >= m.target_streak);
                                }
                            }

                            if (isUnlocked && !m.unlocked) newlyUnlockedId = m.id;
                            return { ...m, unlocked: isUnlocked };
                        });
                        return { xpMilestones: milestones, recentlyUnlockedMilestoneId: newlyUnlockedId };
                    });
                }
            }
        }),
        {
            name: 'pulse-habit-storage',
            version: 1,
        }
    )
);
