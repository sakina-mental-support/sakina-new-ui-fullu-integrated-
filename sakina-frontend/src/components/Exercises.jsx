import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmotionalOS } from '../context/EmotionalOSContext.jsx';
import { composeModularSession } from '../utils/sessionComposer';
import Badge from './Badge';

const Exercises = () => {
    const navigate = useNavigate();
    const { state, emitEvent, dispatch } = useEmotionalOS();

    const pathways = [
        { id: 'nervous', label: 'Reset Nervous System', icon: 'bolt', mood: 'Stressed', energy: 40, color: 'bg-rose-500/10 text-rose-500' },
        { id: 'quiet', label: 'Quiet My Thoughts', icon: 'visibility_off', mood: 'Anxious', energy: 60, color: 'bg-indigo-500/10 text-indigo-500' },
        { id: 'safe', label: 'Feel Safe Again', icon: 'shield_moon', mood: 'Overwhelmed', energy: 20, color: 'bg-slate-500/10 text-slate-500' },
        { id: 'energy', label: 'Recover My Energy', icon: 'battery_charging_full', mood: 'Tired', energy: 10, color: 'bg-amber-500/10 text-amber-500' },
        { id: 'focus', label: 'Rebuild My Focus', icon: 'center_focus_strong', mood: 'Calm', energy: 90, color: 'bg-[#00a292]/10 text-[#00a292]' }
    ];

    const startPathway = (path) => {
        emitEvent('pathway_selected', path);
        dispatch({ type: 'SET_MOOD', payload: path.mood });
        const session = composeModularSession({ 
            currentMood: path.mood, 
            stressLevel: 100 - path.energy,
            emotionalEnergy: path.energy 
        });
        dispatch({ type: 'START_SESSION', payload: session });
        navigate('/exercise-detail', { state: { exercise: session } });
    };

    return (
        <div className="py-6 font-['Inter'] animate-fade-in space-y-24 pb-32 relative z-10">
            
            {/* 1. PATHWAY COMMAND CENTER */}
            <header className="space-y-12">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-16">
                    <div className="flex-1">
                        <Badge variant="solid" color="teal" size="sm" className="mb-8 tracking-[8px] uppercase !bg-[#00a292]/10 !text-[#00a292]">Command Layer v4.5</Badge>
                        <h1 className="font-['Manrope'] text-9xl font-bold text-[#091426] tracking-tighter uppercase leading-[0.8]">
                            Neural <br />
                            <span className="text-[#00a292] italic">Protocols.</span>
                        </h1>
                    </div>
                    <div className="hidden lg:flex gap-4">
                        <div className="w-40 h-40 rounded-[48px] bg-white shadow-sakina flex items-center justify-center group hover:bg-[#091426] transition-all cursor-pointer">
                            <span className="material-symbols-outlined text-4xl text-[#00a292] group-hover:text-white group-hover:rotate-12 transition-all">neurology</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* 2. PREMIUM BENTO PATHWAYS */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {pathways.map((path, i) => (
                    <div 
                        key={path.id}
                        onClick={() => startPathway(path)}
                        className={`relative h-[450px] rounded-[64px] p-12 bg-white shadow-sakina border border-gray-50 flex flex-col justify-between group overflow-hidden cursor-pointer hover:shadow-sakina-lg hover:-translate-y-4 transition-all duration-700`}
                    >
                        <div className={`absolute top-[-20%] right-[-10%] w-40 h-40 rounded-full blur-[60px] opacity-20 transition-all duration-700 group-hover:scale-150 ${path.color.split(' ')[0]}`}></div>
                        
                        <div className="relative z-10">
                            <div className={`w-20 h-20 rounded-[32px] flex items-center justify-center mb-10 transition-all duration-700 group-hover:rotate-6 ${path.color}`}>
                                <span className="material-symbols-outlined text-4xl">{path.icon}</span>
                            </div>
                            <h3 className="text-4xl font-bold text-[#091426] tracking-tighter uppercase leading-none mb-4">{path.label}</h3>
                            <p className="text-xs text-gray-400 font-medium tracking-[2px] uppercase">Neural Recovery Mode: {path.mood}</p>
                        </div>

                        <div className="relative z-10 space-y-6">
                            <div className="flex justify-between items-end">
                                <span className="text-[10px] font-black uppercase tracking-[4px] text-gray-300">Energy Impact</span>
                                <span className="text-2xl font-['Manrope'] font-bold text-[#00a292]">+{path.energy}%</span>
                            </div>
                            <div className="h-1.5 w-full bg-gray-50 rounded-full overflow-hidden">
                                <div className="h-full bg-[#00a292] transition-all duration-[2000ms] group-hover:w-full" style={{ width: `${path.energy}%` }}></div>
                            </div>
                            <button className="w-full py-6 bg-[#091426] text-white rounded-[32px] font-black uppercase tracking-[10px] text-[10px] opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0">Initialize</button>
                        </div>
                    </div>
                ))}
                
                {/* Custom Generator Card (Large) */}
                <div 
                    onClick={() => startPathway({ label: 'Neural Genesis', mood: state.currentMood, energy: 100 })}
                    className="col-span-1 md:col-span-2 lg:col-span-1 bg-[#091426] rounded-[64px] p-12 text-white relative overflow-hidden group cursor-pointer shadow-sakina-lg"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-[#00a292]/20 to-transparent opacity-50 group-hover:scale-110 transition-transform duration-[5s]"></div>
                    <div className="relative z-10 h-full flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                            <Badge variant="solid" color="teal" size="sm" className="!bg-[#00a292]/20 !text-[#00a292] tracking-[5px]">AI Synthesis</Badge>
                            <span className="material-symbols-outlined text-4xl animate-pulse">psychology_alt</span>
                        </div>
                        <div>
                            <h3 className="text-5xl font-bold tracking-tighter uppercase leading-[0.9] mb-8">
                                Deep <br /> <span className="text-[#00a292]">Synthesis.</span>
                            </h3>
                            <p className="text-gray-400 text-sm font-medium leading-relaxed opacity-60">Assemble a unique protocol based on 14.2k neural markers.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. PATIENT HISTORY CONTEXT (The Concept Link) */}
            <section className="space-y-12">
                <div className="flex items-center justify-between">
                    <h2 className="text-4xl font-['Manrope'] font-bold text-[#091426] tracking-tighter uppercase">Recent <span className="text-[#00a292]">Timeline.</span></h2>
                    <Badge variant="subtle" color="teal" size="xs">{state.history.length} Sessions Logged</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {state.history.slice(0, 4).map((entry, i) => (
                        <div key={i} className="bg-white/50 backdrop-blur-md rounded-[48px] p-10 border border-white flex items-center gap-10 shadow-sm opacity-60 hover:opacity-100 transition-opacity">
                            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-[#091426]">
                                <span className="material-symbols-outlined">history</span>
                            </div>
                            <div>
                                <h4 className="text-lg font-bold text-[#091426] tracking-tighter uppercase">{entry.title}</h4>
                                <p className="text-[10px] font-black text-[#00a292] uppercase tracking-[3px] mt-1">{new Date(entry.completedAt).toLocaleDateString()} Recovery</p>
                            </div>
                        </div>
                    ))}
                    {state.history.length === 0 && (
                        <div className="col-span-2 py-20 text-center border-2 border-dashed border-gray-100 rounded-[56px]">
                            <p className="text-gray-300 font-bold uppercase tracking-[5px] text-xs">No History Detected. Start your journey.</p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default Exercises;