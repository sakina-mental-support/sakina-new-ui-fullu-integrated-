import React, { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import { useEmotionalOS } from "../context/EmotionalOSContext.jsx";
import Badge from "./Badge";

const MainLayout = ({ children }) => {
  const { state, dispatch, EventBus, emitEvent } = useEmotionalOS();
  const [localAtmosphere, setLocalAtmosphere] = useState({
      color: '#00a292',
      blur: 'blur-[100px]',
      opacity: 0.05,
      animation: 'animate-blob'
  });

  // 7. EVENT-DRIVEN FLOW (Subscriber Logic)
  useEffect(() => {
      const unsubMood = EventBus.subscribe('mood_selected', (mood) => {
          console.log(`[Layout Brain] Adapting to Mood: ${mood}`);
          // Dynamic atmosphere adjustments
          if (mood === 'Stressed') setLocalAtmosphere({ color: '#ef4444', blur: 'blur-[150px]', opacity: 0.1, animation: 'animate-pulse' });
          if (mood === 'Calm') setLocalAtmosphere({ color: '#00a292', blur: 'blur-[100px]', opacity: 0.05, animation: 'animate-blob' });
      });

      const unsubPanic = EventBus.subscribe('panic_detected', () => {
          console.log(`[Layout Brain] EMERGENCY OVERRIDE ACTIVE`);
          setLocalAtmosphere({ color: '#ffffff', blur: 'blur-[200px]', opacity: 0.2, animation: 'animate-pulse' });
      });

      return () => {
          unsubMood();
          unsubPanic();
      };
  }, [EventBus]);

  return (
    <div className={`flex min-h-screen transition-all duration-[3000ms] ${state.isPanicMode ? 'bg-white' : (state.activeWorld === 'Night Sky' ? 'bg-[#091426]' : 'bg-[#f7f9fb]')}`}>
      
      {/* 🌌 EMOTIONAL WORLD SYSTEM (Living Shell) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div 
          className={`absolute top-[-10%] right-[-10%] w-[70%] h-[70%] rounded-full transition-all duration-[4000ms] ${localAtmosphere.blur} ${localAtmosphere.animation}`}
          style={{ backgroundColor: localAtmosphere.color, opacity: localAtmosphere.opacity }}
        ></div>
        
        {state.activeWorld === 'Fog World' && (
            <div className="absolute inset-0 bg-indigo-500/5 backdrop-blur-[40px] animate-in fade-in duration-[3000ms]"></div>
        )}
      </div>

      {/* ⚡ EMERGENCY CALM MODE (UI Override) */}
      {state.isPanicMode ? (
          <div className="fixed inset-0 z-[1000] bg-white flex flex-col items-center justify-center p-20 animate-in fade-in duration-1000">
              <Badge variant="solid" color="rose" size="sm" className="mb-10 tracking-[10px] animate-pulse">PANIC MODE ACTIVE</Badge>
              <h1 className="text-8xl font-['Manrope'] font-black text-[#091426] tracking-tighter uppercase mb-12">Just <br /> <span className="text-[#00a292] italic text-9xl">Breathe.</span></h1>
              <div className="w-64 h-64 border-8 border-dashed border-[#00a292]/20 rounded-full animate-spin-slow mb-16 flex items-center justify-center">
                  <div className="w-48 h-48 bg-[#00a292]/10 rounded-full animate-pulse"></div>
              </div>
              <button 
                onClick={() => dispatch({ type: 'TOGGLE_PANIC', payload: false })}
                className="px-20 py-8 border-2 border-gray-100 text-gray-400 font-bold rounded-full hover:text-rose-500 hover:border-rose-100 transition-all uppercase tracking-[5px] text-[10px]"
              >
                  I'm Feeling Safer Now
              </button>
          </div>
      ) : (
          <>
            <Sidebar />
            <main className={`flex-1 transition-all duration-1000 ${state.activeWorld === 'Fog World' ? 'opacity-40 scale-[0.98]' : 'opacity-100'} p-10 relative z-10 ml-64`}>
                <div className="max-w-[1600px] mx-auto">
                    {children}
                </div>
            </main>
          </>
      )}
    </div>
  );
};

export default MainLayout;
