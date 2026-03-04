import { useEffect, useState } from 'react';
import { useHabitStore } from '../store/useHabitStore';
import { Trophy, Star, X } from 'lucide-react';
import { cn } from '../lib/utils';

export function AchievementOverlay() {
    const unlockedId = useHabitStore((state) => state.recentlyUnlockedMilestoneId);
    const clear = useHabitStore((state) => state.clearRecentlyUnlocked);
    const milestone = useHabitStore((state) =>
        state.xpMilestones.find(m => m.id === unlockedId)
    );

    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (unlockedId) {
            setIsVisible(true);
            const timer = setTimeout(() => {
                // Auto-close after 8 seconds
                handleClose();
            }, 8000);
            return () => clearTimeout(timer);
        }
    }, [unlockedId]);

    const handleClose = () => {
        setIsVisible(false);
        setTimeout(clear, 500); // Wait for fade-out
    };

    if (!milestone) return null;

    return (
        <div
            className={cn(
                "fixed inset-0 z-[100] flex items-center justify-center p-4 transition-all duration-700 backdrop-blur-md bg-slate-900/40",
                isVisible ? "opacity-100 scale-100" : "opacity-0 scale-110 pointer-events-none"
            )}
        >
            {/* Confetti-like ambient stars */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(20)].map((_, i) => (
                    <Star
                        key={i}
                        className={cn(
                            "absolute text-amber-500/30 animate-pulse",
                            i % 2 === 0 ? "w-4 h-4" : "w-6 h-6"
                        )}
                        style={{
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 2}s`
                        }}
                    />
                ))}
            </div>

            <div className="relative bg-slate-800 border-2 border-amber-500/50 rounded-3xl p-8 max-w-md w-full shadow-[0_0_50px_rgba(245,158,11,0.2)] text-center transform transition-all duration-700 delay-100">
                <button
                    onClick={handleClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                >
                    <X className="w-6 h-6" />
                </button>

                <div className="mb-6 flex justify-center">
                    <div className="relative">
                        <div className="absolute inset-0 bg-amber-500 blur-2xl opacity-20 animate-pulse" />
                        <div className="bg-amber-500 p-5 rounded-2xl shadow-xl shadow-amber-500/40 relative">
                            <Trophy className="w-12 h-12 text-slate-900" />
                        </div>
                    </div>
                </div>

                <h2 className="text-3xl font-black text-white mb-2 tracking-tight">
                    ACHIEVEMENT UNLOCKED!
                </h2>

                <div className="text-amber-400 font-bold text-lg mb-6 uppercase tracking-wider">
                    {milestone.title}
                </div>

                <div className="bg-slate-900/50 rounded-2xl p-6 border border-slate-700/50 mb-8">
                    <div className="text-slate-400 text-sm mb-1 uppercase font-bold tracking-widest">
                        Your Reward
                    </div>
                    <div className="text-2xl font-black text-amber-100">
                        {milestone.prize_text}
                    </div>
                </div>

                <button
                    onClick={handleClose}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-xl shadow-lg transition-all active:scale-95"
                >
                    AMAZING!
                </button>
            </div>
        </div>
    );
}
