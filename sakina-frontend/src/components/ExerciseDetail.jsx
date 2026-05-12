import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Badge from './Badge';
import { useEmotionalOS } from '../context/EmotionalOSContext.jsx';

const ExerciseDetail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { state, dispatch, emitEvent } = useEmotionalOS();
    
    // 🛡️ Robust State Recovery
    const exercise = location.state?.exercise || state.activeSession || null;
    
    const [phase, setPhase] = useState('narrative');
    const [activeBlockIndex, setActiveBlockIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const [breathState, setBreathState] = useState('Inhale'); 
    const [instruction, setInstruction] = useState("Initializing neural environment...");

    // Safe access to current block
    const currentBlock = exercise?.blocks ? exercise.blocks[activeBlockIndex] : null;

    useEffect(() => {
        if (!exercise || !exercise.blocks) {
            console.error("Critical: No exercise or blocks found. Redirecting to safety.");
            navigate('/exercises');
            return;
        }

        const timer = setTimeout(() => {
            setPhase('interaction');
            emitEvent('session_interaction_started', { sessionId: exercise.id });
        }, 5000);
        return () => clearTimeout(timer);
    }, [exercise, navigate, emitEvent]);

    useEffect(() => {
        if (phase === 'interaction' && currentBlock) {
            setInstruction(currentBlock.instruction || "Focus on the pulse.");
            
            const cycle = setInterval(() => {
                setBreathState(prev => {
                    if (prev === 'Inhale') return 'Hold';
                    if (prev === 'Hold') return 'Exhale';
                    return 'Inhale';
                });
            }, 4000);
            return () => clearInterval(cycle);
        }
    }, [phase, currentBlock]);

    useEffect(() => {
        if (phase === 'interaction' && exercise?.blocks) {
            const blockDuration = 25; 
            const interval = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        if (activeBlockIndex < exercise.blocks.length - 1) {
                            setActiveBlockIndex(prevIdx => prevIdx + 1);
                            return 0;
                        } else {
                            clearInterval(interval);
                            setPhase('post');
                            dispatch({ type: 'COMPLETE_SESSION', payload: exercise });
                            return 100;
                        }
                    }
                    return prev + (100 / (blockDuration * 10));
                });
            }, 100);
            return () => clearInterval(interval);
        }
    }, [phase, activeBlockIndex, exercise, dispatch]);

    // 🛡️ Final Render Safety
    if (!exercise) {
        return (
            <div className="fixed inset-0 bg-[#f7f9fb] flex items-center justify-center">
                <div className="text-center space-y-6">
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto text-[#00a292] animate-pulse">
                        <span className="material-symbols-outlined text-4xl">sync</span>
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[5px] text-gray-400">Syncing Neural Data...</p>
                </div>
            </div>
        );
    }

    const theme = {
        'Ocean World': { color: '#00a292', bg: 'bg-[#f0f9f8]' },
        'Fog World': { color: '#6366f1', bg: 'bg-[#f5f5ff]' },
        'Night Sky': { color: '#fbbf24', bg: 'bg-[#091426]' },
        'Forest World': { color: '#10b981', bg: 'bg-[#f0fff4]' }
    };
    const activeTheme = theme[exercise.world] || theme['Ocean World'];

    return (
        <div className={`fixed inset-0 z-[100] flex flex-col font-['Inter'] overflow-hidden transition-all duration-[2000ms] ${activeTheme.bg}`}>
            
            {/* Cinematic Background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-gradient-to-b from-white/80 to-transparent z-10"></div>
                <img src={exercise.imageUrl} className="w-full h-full object-cover opacity-10 blur-sm scale-110" alt="Atmosphere" />
            </div>

            {/* Neural HUD */}
            <div className="absolute top-12 left-12 right-12 z-20 flex justify-between items-center">
                <div className="flex items-center gap-6">
                    <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#00a292] border border-gray-100">
                        <span className="material-symbols-outlined">{currentBlock?.icon || 'neurology'}</span>
                    </div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[5px] text-gray-300">Phase {activeBlockIndex + 1} of {exercise.blocks?.length}</p>
                        <h4 className="text-sm font-bold text-[#091426] tracking-tight">{currentBlock?.title}</h4>
                    </div>
                </div>
            </div>

            {/* Experience Center */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-10 text-center">
                
                {phase === 'narrative' && (
                    <div className="max-w-5xl space-y-16 animate-in fade-in zoom-in duration-[2500ms]">
                        <Badge variant="solid" color="teal" size="sm" className="mb-12 tracking-[10px] uppercase !bg-[#00a292]/10 !text-[#00a292]">Initialization</Badge>
                        <h1 className="text-7xl font-['Manrope'] font-bold text-[#091426] tracking-tighter uppercase leading-[0.95]">
                            Preparing your <br />
                            <span className="text-[#00a292] italic">{exercise.world}</span> protocol.
                        </h1>
                        <div className="w-64 h-1 bg-gray-100 mx-auto rounded-full overflow-hidden">
                            <div className="h-full bg-[#00a292] animate-shimmer w-full"></div>
                        </div>
                    </div>
                )}

                {phase === 'interaction' && currentBlock && (
                    <div className="w-full max-w-6xl flex flex-col items-center animate-in fade-in duration-2000">
                        <div className="relative w-[500px] h-[500px] flex items-center justify-center mb-16">
                            <div className={`absolute inset-0 bg-[#00a292]/5 rounded-full transition-all duration-[4000ms] ${breathState === 'Inhale' ? 'scale-100 opacity-30' : 'scale-50 opacity-0'}`}></div>
                            
                            <div className={`w-[280px] h-[280px] rounded-[90px] bg-white border border-gray-100 flex flex-col items-center justify-center shadow-xl transition-all duration-[4000ms] ${breathState === 'Inhale' ? 'scale-110' : 'scale-90'}`}>
                                <h3 className="text-5xl font-['Manrope'] font-bold text-[#091426] uppercase tracking-tighter mb-4">{breathState}</h3>
                                <div className="flex gap-1">
                                    <div className={`w-2 h-2 rounded-full ${breathState === 'Inhale' ? 'bg-[#00a292]' : 'bg-gray-100'}`}></div>
                                    <div className={`w-2 h-2 rounded-full ${breathState === 'Hold' ? 'bg-[#00a292]' : 'bg-gray-100'}`}></div>
                                    <div className={`w-2 h-2 rounded-full ${breathState === 'Exhale' ? 'bg-[#00a292]' : 'bg-gray-100'}`}></div>
                                </div>
                            </div>

                            <svg className="absolute inset-0 w-full h-full -rotate-90">
                                <circle cx="250" cy="250" r="230" className="stroke-gray-100/50 fill-none" strokeWidth="2" />
                                <circle 
                                    cx="250" cy="250" r="230" 
                                    className="stroke-[#00a292] fill-none transition-all duration-300" 
                                    strokeWidth="6"
                                    strokeDasharray="1445"
                                    strokeDashoffset={1445 - (1445 * progress) / 100}
                                    strokeLinecap="round"
                                />
                            </svg>
                        </div>

                        <div className="max-w-2xl space-y-8">
                            <h2 className="text-5xl font-['Manrope'] font-bold text-[#091426] tracking-tighter uppercase">{exercise.title}</h2>
                            <div className="bg-white/40 backdrop-blur-md px-10 py-8 rounded-[40px] border border-white shadow-sm">
                                <p className="text-lg font-medium text-[#091426] leading-relaxed italic opacity-80">
                                    "{instruction}"
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {phase === 'post' && (
                    <div className="max-w-4xl space-y-16 animate-in zoom-in duration-[1500ms]">
                        <div className="w-40 h-40 bg-[#091426] rounded-[48px] flex items-center justify-center mx-auto shadow-2xl text-white">
                            <span className="material-symbols-outlined text-6xl">check_circle</span>
                        </div>
                        <h2 className="text-7xl font-['Manrope'] font-bold text-[#091426] tracking-tighter uppercase leading-[0.8] mb-8">
                            Protocol <br /> <span className="text-[#00a292]">Completed.</span>
                        </h2>
                        <button 
                            onClick={() => navigate('/exercises')}
                            className="px-24 py-10 bg-[#091426] text-white rounded-full font-black uppercase tracking-[15px] text-xs shadow-2xl hover:bg-[#00a292] transition-all"
                        >
                            Return Home
                        </button>
                    </div>
                )}
            </div>

            <div className="absolute bottom-12 right-12 z-[200]">
                <button 
                    onClick={() => navigate('/exercises')} 
                    className="flex items-center gap-4 bg-white/50 backdrop-blur-3xl px-8 py-5 rounded-[32px] border border-white shadow-xl hover:bg-rose-500 hover:text-white transition-all group"
                >
                    <span className="text-[10px] font-black uppercase tracking-[4px]">Abort Protocol</span>
                    <span className="material-symbols-outlined">close</span>
                </button>
            </div>
        </div>
    );
};

export default ExerciseDetail;