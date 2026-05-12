import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Badge from './Badge';
import { useEmotionalOS } from '../context/EmotionalOSContext.jsx';
import { saveInterventionSession } from '../services/api';

const InterventionDetail = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { state, dispatch, emitEvent } = useEmotionalOS();
    const shift = location.state?.exercise || state.activeSession;
    
    const [phase, setPhase] = useState('transport'); 
    const [activeBlockIndex, setActiveBlockIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const [breathState, setBreathState] = useState('Inhale');
    const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

    const currentBlock = shift?.blocks ? shift.blocks[activeBlockIndex] : null;

    useEffect(() => {
        if (!shift) { navigate('/exercises'); return; }
        const timer = setTimeout(() => setPhase('intervention'), 5000);
        return () => clearTimeout(timer);
    }, [shift, navigate]);

    useEffect(() => {
        if (phase === 'intervention' && currentBlock) {
            const blockDuration = 25;
            const interval = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) {
                        if (activeBlockIndex < shift.blocks.length - 1) {
                            setActiveBlockIndex(prevIdx => prevIdx + 1);
                            return 0;
                        } else {
                            clearInterval(interval);
                            setPhase('integrated');
                            dispatch({ type: 'COMPLETE_SESSION', payload: shift });
                            // Persist to MongoDB
                            saveInterventionSession({
                                title: shift.title || shift.world,
                                world: shift.world,
                                color: shift.color,
                                moodBefore: shift.mood || 'Unknown',
                                blocks: shift.blocks || [],
                                stressLevel: state.stressLevel,
                            }).catch(() => {});
                            return 100;
                        }
                    }
                    return prev + (100 / (blockDuration * 10));
                });
            }, 100);
            return () => clearInterval(interval);
        }
    }, [phase, currentBlock, activeBlockIndex, shift, dispatch]);

    useEffect(() => {
        if (phase === 'intervention') {
            const cycle = setInterval(() => {
                setBreathState(prev => prev === 'Inhale' ? 'Exhale' : 'Inhale');
            }, 5000);
            return () => clearInterval(cycle);
        }
    }, [phase]);

    const handleMouseMove = (e) => {
        setMousePos({ x: (e.clientX / window.innerWidth) * 100, y: (e.clientY / window.innerHeight) * 100 });
    };

    if (!shift) return null;

    return (
        <div 
            onMouseMove={handleMouseMove}
            className={`fixed inset-0 z-[100] flex flex-col font-['Inter'] overflow-hidden transition-all duration-[3000ms] ${shift.color === 'navy' ? 'bg-[#050b1a]' : 'bg-[#f0f4f8]'}`}
        >
            
            {/* 🌌 EXPERIMENTAL ATMOSPHERE ENGINE */}
            <div className="absolute inset-0 z-0">
                {/* Dynamic Gradient World */}
                <div 
                    className="absolute inset-0 transition-all duration-[5000ms] opacity-40 blur-[120px]"
                    style={{ 
                        background: `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, ${shift.color === 'teal' ? '#00a292' : '#6366f1'} 0%, transparent 50%)`
                    }}
                ></div>
                
                {/* Floating Neural Satellites */}
                {[...Array(6)].map((_, i) => (
                    <div 
                        key={i}
                        className="absolute w-[400px] h-[400px] rounded-full blur-[100px] opacity-10 animate-blob"
                        style={{ 
                            background: shift.color === 'teal' ? '#00a292' : '#6366f1',
                            top: `${Math.random() * 80}%`,
                            left: `${Math.random() * 80}%`,
                            animationDelay: `${i * 2}s`
                        }}
                    ></div>
                ))}
            </div>

            {/* 🚀 MINIMALIST FLOATING HUD */}
            <div className="absolute top-16 left-16 z-20 space-y-1">
                <div className="flex items-center gap-4 group">
                    <div className="w-1.5 h-8 bg-[#00a292] rounded-full group-hover:h-12 transition-all"></div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[6px] text-gray-400">Neural Shift Active</p>
                        <h4 className="text-2xl font-['Manrope'] font-bold text-[#091426] tracking-tight italic opacity-60">{shift.world}</h4>
                    </div>
                </div>
            </div>

            <div className="absolute top-16 right-16 z-20 text-right">
                <p className="text-[10px] font-black uppercase tracking-[6px] text-gray-400 mb-2">Stability Link</p>
                <div className="flex gap-1 justify-end">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className={`w-6 h-1 rounded-full ${i <= activeBlockIndex ? 'bg-[#00a292]' : 'bg-gray-200 opacity-20'}`}></div>
                    ))}
                </div>
            </div>

            {/* 🚀 CORE INTERVENTION HUB (Abstract & Fluid) */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-10 text-center">
                
                {/* PHASE 1: TRANSPORT (The Minimalist Entry) */}
                {phase === 'transport' && (
                    <div className="max-w-6xl space-y-12 animate-in fade-in duration-[4000ms]">
                        <h1 className="text-[120px] font-['Manrope'] font-bold text-[#091426] tracking-[-0.08em] uppercase leading-[0.75]">
                            Let it <br />
                            <span className="text-[#00a292]">Shift.</span>
                        </h1>
                        <p className="text-sm font-black uppercase tracking-[15px] text-gray-300 animate-pulse">Initializing Neural Protocol {shift.id.slice(-4)}</p>
                    </div>
                )}

                {/* PHASE 2: INTERVENTION (Fluid Morphing) */}
                {phase === 'intervention' && currentBlock && (
                    <div className="w-full max-w-7xl flex flex-col items-center">
                        
                        {/* THE NEURAL BLOB (Replacement for Circle) */}
                        <div className="relative w-[700px] h-[700px] flex items-center justify-center mb-20 group">
                            
                            {/* The Fluid Shape */}
                            <div 
                                className={`absolute inset-0 transition-all duration-[5000ms] ease-in-out ${breathState === 'Inhale' ? 'scale-110 rotate-12 rounded-[30%_70%_70%_30%_/_30%_30%_70%_70%]' : 'scale-90 rotate-0 rounded-[70%_30%_30%_70%_/_70%_70%_30%_30%]'}`}
                                style={{ 
                                    background: `linear-gradient(135deg, ${shift.color === 'teal' ? '#00a292' : '#6366f1'} 0%, #091426 100%)`,
                                    boxShadow: breathState === 'Inhale' ? `0 0 100px ${shift.color === 'teal' ? 'rgba(0,162,146,0.3)' : 'rgba(99,102,241,0.3)'}` : 'none'
                                }}
                            >
                                <div className="absolute inset-0 bg-white/5 backdrop-blur-3xl rounded-inherit border border-white/10"></div>
                            </div>

                            {/* Internal HUD */}
                            <div className="relative z-20 text-center space-y-4">
                                {currentBlock.id.includes('cog') ? (
                                    <div className="animate-in zoom-in px-12">
                                        <h3 className="text-5xl font-['Manrope'] font-black text-white uppercase tracking-tighter italic">Interrupt.</h3>
                                        <p className="text-xl font-medium text-white/80 leading-tight mt-6">"{currentBlock.instruction}"</p>
                                    </div>
                                ) : (
                                    <>
                                        <h3 className="text-[120px] font-['Manrope'] font-bold text-white uppercase tracking-[-0.05em] leading-none opacity-90">{breathState}</h3>
                                        <div className="flex gap-4 justify-center items-center">
                                            <div className="h-1 w-20 bg-white/20 rounded-full overflow-hidden">
                                                <div className="h-full bg-white transition-all duration-300" style={{ width: `${progress}%` }}></div>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>

                            {/* Floating Instruction Satellites */}
                            {!currentBlock.id.includes('cog') && (
                                <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[600px] text-center animate-in slide-in-from-bottom-10 duration-1000">
                                    <p className="text-2xl font-medium text-[#091426] leading-relaxed italic opacity-40">
                                        "{currentBlock.instruction}"
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* PHASE 3: INTEGRATED (The Abstract Success) */}
                {phase === 'integrated' && (
                    <div className="max-w-4xl space-y-24 animate-in zoom-in duration-[1500ms]">
                        <h2 className="text-[140px] font-['Manrope'] font-bold text-[#091426] tracking-[-0.08em] uppercase leading-[0.7]">
                            State <br /> <span className="text-[#00a292]">Fixed.</span>
                        </h2>
                        <div className="flex justify-center gap-32">
                            <div className="text-left border-l-4 border-[#00a292] pl-10">
                                <p className="text-[10px] font-black uppercase tracking-[5px] text-gray-400 mb-2">Stability Gain</p>
                                <p className="text-7xl font-bold text-[#091426] tracking-tighter">+24%</p>
                            </div>
                            <div className="text-left border-l-4 border-indigo-500 pl-10">
                                <p className="text-[10px] font-black uppercase tracking-[5px] text-gray-400 mb-2">Neural Balance</p>
                                <p className="text-7xl font-bold text-[#091426] tracking-tighter">Peak</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => navigate('/exercises')}
                            className="px-32 py-12 bg-[#091426] text-white rounded-full font-black uppercase tracking-[20px] text-xs shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] hover:scale-105 active:scale-95 transition-all"
                        >
                            Complete
                        </button>
                    </div>
                )}
            </div>

            {/* Exit Control (Minimalist) */}
            <div className="absolute bottom-16 right-16 z-[200]">
                <button 
                    onClick={() => navigate('/exercises')} 
                    className="w-16 h-16 bg-white/20 backdrop-blur-3xl border border-white/40 rounded-full flex items-center justify-center text-[#091426] hover:bg-rose-500 hover:text-white transition-all shadow-xl"
                >
                    <span className="material-symbols-outlined">close</span>
                </button>
            </div>
        </div>
    );
};

export default InterventionDetail;
