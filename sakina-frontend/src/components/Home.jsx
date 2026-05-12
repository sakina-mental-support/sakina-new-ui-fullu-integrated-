import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmotionalOS } from '../context/EmotionalOSContext.jsx';
import { composeEmotionalShift } from '../utils/sessionComposer';
import Badge from './Badge';

const Home = () => {
    const navigate = useNavigate();
    const { state, dispatch, emitEvent } = useEmotionalOS();
    const [greeting, setGreeting] = useState("Good Morning");
    
    useEffect(() => {
        const storedProfile = localStorage.getItem('sakina_profile');
        if (!storedProfile) navigate('/onboarding');

        const hour = new Date().getHours();
        if (hour < 12) setGreeting("Good Morning");
        else if (hour < 17) setGreeting("Good Afternoon");
        else setGreeting("Good Evening");
    }, [navigate]);

    const handleQuickReset = () => {
        emitEvent('panic_detected', { source: 'dashboard_sos' });
    };

    const handleGenerateShift = () => {
        const shift = composeEmotionalShift(state);
        dispatch({ type: 'START_SESSION', payload: shift });
        navigate('/intervention-detail', { state: { exercise: shift } });
    };

    return (
        <div className="py-6 font-['Inter'] animate-fade-in space-y-16 pb-24 relative z-10">
            
            {/* 🚀 NEURAL PULSE HEADER */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-12">
                <div className="space-y-6">
                    <div className="flex items-center gap-4">
                        <Badge variant="solid" color="teal" size="sm" className="tracking-[5px] uppercase !bg-[#00a292]/10 !text-[#00a292]">
                            {state.activeWorld} Mode Active
                        </Badge>
                        <div className="flex gap-1 animate-pulse">
                            <div className="w-2 h-2 rounded-full bg-[#00a292]"></div>
                            <div className="w-2 h-2 rounded-full bg-[#00a292]/30"></div>
                        </div>
                    </div>
                    <h1 className="font-['Manrope'] text-8xl font-bold text-[#091426] tracking-tighter uppercase leading-[0.85]">
                        {greeting}, <br />
                        <span className="text-[#00a292] italic">Recovering?</span>
                    </h1>
                </div>
                <div className="flex gap-4">
                    <button 
                        onClick={handleQuickReset}
                        className="px-12 py-8 bg-rose-500 text-white rounded-[40px] shadow-2xl shadow-rose-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-4 group"
                    >
                        <span className="material-symbols-outlined group-hover:animate-ping">emergency</span>
                        <span className="text-sm font-black uppercase tracking-[3px]">Panic Mode</span>
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                
                {/* 🚀 ADAPTIVE NEURAL HERO */}
                <div className="lg:col-span-8 group">
                    <div className="bg-[#091426] rounded-[64px] p-16 md:p-24 text-white relative overflow-hidden shadow-sakina-lg transition-all duration-[2000ms]">
                        <div className={`absolute top-[-20%] right-[-10%] w-[80%] h-[120%] bg-[#00a292]/10 rounded-full blur-[140px] transition-all duration-[3000ms] ${state.stressLevel > 70 ? 'animate-pulse scale-125' : 'animate-blob'}`}></div>
                        
                        <div className="relative z-10">
                            <Badge variant="solid" color="teal" size="sm" className="mb-10 tracking-[6px] !bg-white/10">Neural Intelligence Layer</Badge>
                            <h2 className="text-7xl font-['Manrope'] font-bold mb-8 tracking-tighter uppercase leading-[0.9]">
                                Your <span className="text-[#00a292]">Nervous System</span> <br />
                                Needs a Shift.
                            </h2>
                            <p className="text-gray-400 text-2xl font-medium leading-relaxed mb-16 max-w-xl opacity-80">
                                {state.currentMood === 'Stressed' 
                                    ? "I've detected a physiological pattern that needs a Sensory Recalibration. Let me shift your reality for 90 seconds."
                                    : "Systems are balanced. Shall we initiate a focus transition for your next deep work session?"}
                            </p>
                            <button 
                                onClick={handleGenerateShift}
                                className="px-20 py-10 bg-white text-[#091426] font-black rounded-[48px] shadow-2xl hover:bg-[#00a292] hover:text-white transition-all uppercase tracking-[15px] text-xs"
                            >
                                Initiate Shift
                            </button>
                        </div>
                    </div>
                </div>

                {/* 🚀 EMOTIONAL METRICS */}
                <div className="lg:col-span-4 space-y-10">
                    <div className="bg-white rounded-[48px] p-12 shadow-sakina border border-gray-50 space-y-12">
                        <h3 className="text-[11px] font-black uppercase tracking-[6px] text-gray-300">System Metrics</h3>
                        
                        <div className="space-y-4">
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-[2px]">
                                <span className="text-[#091426]">Stress Intensity</span>
                                <span className="text-[#00a292]">{state.stressLevel}%</span>
                            </div>
                            <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden">
                                <div className="h-full bg-rose-500 transition-all duration-1000" style={{ width: `${state.stressLevel}%` }}></div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-[2px]">
                                <span className="text-[#091426]">Neural Energy</span>
                                <span className="text-[#00a292]">{state.emotionalEnergy}%</span>
                            </div>
                            <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden">
                                <div className="h-full bg-[#00a292] transition-all duration-1000" style={{ width: `${state.emotionalEnergy}%` }}></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#f7f9fb] rounded-[48px] p-12 flex flex-col items-center text-center group cursor-pointer hover:bg-white transition-all border border-transparent hover:border-gray-100" onClick={() => navigate('/chat')}>
                        <div className="w-24 h-24 rounded-[36px] bg-white text-[#00a292] flex items-center justify-center mb-8 shadow-sakina group-hover:rotate-12 transition-transform">
                            <span className="material-symbols-outlined text-5xl">psychology_alt</span>
                        </div>
                        <h4 className="text-xl font-bold text-[#091426] tracking-tight mb-2">Neural Link</h4>
                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-[4px]">Active: {state.aiContext.style}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
