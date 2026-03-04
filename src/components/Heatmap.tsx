import { useMemo } from 'react';
import {
    subDays,
    format,
    eachDayOfInterval,
    isSameDay,
    startOfToday,
    getDay
} from 'date-fns';
import { cn } from '../lib/utils';

interface HeatmapProps {
    completedDates: string[];
    colorClassName?: string;
}

export function Heatmap({ completedDates, colorClassName = "bg-indigo-500" }: HeatmapProps) {
    const today = startOfToday();
    // Show last 91 days (13 weeks)
    const days = useMemo(() => {
        const interval = eachDayOfInterval({
            start: subDays(today, 90),
            end: today
        });
        return interval;
    }, [today]);

    // Group days into weeks
    const weeks = useMemo(() => {
        const weeksArr: Date[][] = [];
        let currentWeek: Date[] = [];

        days.forEach((day) => {
            currentWeek.push(day);
            if (getDay(day) === 6 || isSameDay(day, today)) {
                weeksArr.push(currentWeek);
                currentWeek = [];
            }
        });

        if (currentWeek.length > 0) {
            weeksArr.push(currentWeek);
        }

        return weeksArr;
    }, [days, today]);

    return (
        <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-none">
            {weeks.map((week, weekIdx) => (
                <div key={weekIdx} className="flex flex-col gap-1">
                    {/* Placeholder for days that don't exist in the first week if necessary */}
                    {weekIdx === 0 && week.length < 7 && Array.from({ length: 7 - week.length }).map((_, i) => (
                        <div key={`empty-${i}`} className="w-3 h-3 rounded-sm bg-transparent" />
                    ))}

                    {week.map((day) => {
                        const dateStr = format(day, 'yyyy-MM-dd');
                        const isCompleted = completedDates.includes(dateStr);
                        const isToday = isSameDay(day, today);

                        return (
                            <div
                                key={dateStr}
                                title={`${format(day, 'MMM d, yyyy')}${isCompleted ? ': Done' : ''}`}
                                className={cn(
                                    "w-3 h-3 rounded-[2px] transition-all duration-300",
                                    isCompleted
                                        ? colorClassName
                                        : "bg-slate-800 border border-slate-700/50",
                                    isToday && !isCompleted && "border-slate-500 ring-1 ring-slate-500/30"
                                )}
                            />
                        );
                    })}
                </div>
            ))}
        </div>
    );
}
