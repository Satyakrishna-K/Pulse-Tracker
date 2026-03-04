import { useState } from 'react';
import { useHabitStore } from '../store/useHabitStore';
import { Heart, Trash2, Send, Sparkles, Calendar } from 'lucide-react';
import { format } from 'date-fns';

export function MomentsView() {
    const { moments, addMoment, deleteMoment } = useHabitStore();
    const [text, setText] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (text.trim()) {
            addMoment(text.trim());
            setText('');
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 py-8 space-y-12 animate-in fade-in duration-700">
            {/* Input Section */}
            <section className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-rose-500/20 via-orange-500/20 to-amber-500/20 rounded-3xl blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative bg-slate-900/40 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 md:p-8 shadow-2xl">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-rose-500/10 rounded-xl">
                            <Heart className="w-6 h-6 text-rose-400 fill-rose-400/20" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Capture a Heartful Moment</h2>
                            <p className="text-sm text-slate-400">Something special happened? Write it down.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Today, I noticed..."
                            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-2xl px-6 py-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500/50 transition-all min-h-[120px] resize-none text-lg leading-relaxed"
                        />
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={!text.trim()}
                                className="flex items-center gap-2 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-2xl font-bold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-rose-900/20"
                            >
                                <Send className="w-4 h-4" />
                                Save to Board
                            </button>
                        </div>
                    </form>
                </div>
            </section>

            {/* Moments Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-24">
                {moments.length === 0 ? (
                    <div className="col-span-full py-20 text-center space-y-4 opacity-50">
                        <Sparkles className="w-12 h-12 text-slate-500 mx-auto" />
                        <p className="text-slate-400 font-medium">Your memory board is waiting for its first spark.</p>
                    </div>
                ) : (
                    moments.map((moment) => (
                        <div
                            key={moment.id}
                            className="group relative bg-slate-800/30 backdrop-blur-sm border border-slate-700/30 rounded-3xl p-6 hover:border-rose-500/30 transition-all duration-500 hover:shadow-xl hover:shadow-rose-950/10"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-900/50 px-3 py-1 rounded-full border border-slate-700/50">
                                    <Calendar className="w-3 h-3" />
                                    {format(new Date(moment.date), 'MMM d, yyyy')}
                                </div>
                                <button
                                    onClick={() => deleteMoment(moment.id)}
                                    className="opacity-0 group-hover:opacity-100 p-2 text-slate-500 hover:text-rose-400 transition-all duration-300 transform hover:scale-110"
                                    title="Delete Memory"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                            <p className="text-slate-200 leading-relaxed text-lg italic font-serif">
                                "{moment.text}"
                            </p>

                            {/* Subtle corner accent */}
                            <div className="absolute bottom-4 right-4 text-rose-500/10 group-hover:text-rose-500/30 transition-colors duration-500">
                                <Heart className="w-8 h-8 rotate-12" />
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
