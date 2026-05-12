import React, { useState, useRef, useEffect } from 'react';
import Badge from './Badge';
import { useEmotionalOS } from '../context/EmotionalOSContext.jsx';
import axios from 'axios';

const SESSION_STAGES = [
    { id: 'checkin', label: 'Emotional Check-In', icon: 'favorite', prompt: "Welcome. Before we begin, I want to understand where you are right now. On a scale from 1 to 10 — how are you feeling in this moment? And what word best describes it?" },
    { id: 'explore', label: 'Problem Exploration', icon: 'explore', prompt: "Thank you for sharing that. I want to give this the space it deserves. Can you tell me a bit more about what's been weighing on you lately? There is no rush." },
    { id: 'analysis', label: 'Thought Analysis', icon: 'psychology', prompt: "I hear you. Sometimes our thoughts can become very loud and distorted. When this situation happens, what does your inner voice tell you? What's the first automatic thought that comes up?" },
    { id: 'reflection', label: 'Reflection', icon: 'self_improvement', prompt: "That takes real courage to look at. Let's reflect: Is there another way to see this situation? If a close friend was going through the same thing, what would you gently tell them?" },
    { id: 'action', label: 'Action Plan', icon: 'rocket_launch', prompt: "You've shown great insight today. Let's close with one gentle, achievable action. What is one small thing you could do in the next 24 hours that would be a small act of care for yourself?" },
];

const TherapySession = () => {
    const { state } = useEmotionalOS();
    const [stageIndex, setStageIndex] = useState(0);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [sessionComplete, setSessionComplete] = useState(false);
    const messagesEndRef = useRef(null);

    const currentStage = SESSION_STAGES[stageIndex];
    const profile = JSON.parse(localStorage.getItem('sakina_profile') || '{"name": "User"}');

    // Initialize first AI message
    useEffect(() => {
        setMessages([{ role: 'ai', content: SESSION_STAGES[0].prompt, stage: SESSION_STAGES[0].id }]);
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async () => {
        if (!input.trim() || loading) return;
        const userMsg = { role: 'user', content: input };
        const updated = [...messages, userMsg];
        setMessages(updated);
        setInput('');
        setLoading(true);

        const nextStageIndex = stageIndex + 1;
        const isLast = nextStageIndex >= SESSION_STAGES.length;

        try {
            const API = import.meta.env.VITE_API_URL || 'http://localhost:5001';
            const res = await axios.post(`${API}/api/chat`, {
                message: input,
                context: {
                    userName: profile.name,
                    persona: 'Calm Therapist',
                    systemWorld: state.activeWorld,
                    intensity: state.stressLevel,
                    history: updated.slice(-6).map(m => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.content })),
                    therapyStage: currentStage.id,
                    nextStage: isLast ? null : SESSION_STAGES[nextStageIndex].label
                }
            });
            const aiResponse = res.data?.response || (isLast ? "You have done something meaningful today. That matters. Take care of yourself." : SESSION_STAGES[nextStageIndex].prompt);

            setMessages(prev => [...prev, { role: 'ai', content: aiResponse, stage: isLast ? 'complete' : SESSION_STAGES[nextStageIndex].id }]);
            if (!isLast) setStageIndex(nextStageIndex);
            else setSessionComplete(true);
        } catch {
            const fallback = isLast ? "Thank you for sharing so openly. You've done something valuable today." : SESSION_STAGES[nextStageIndex].prompt;
            setMessages(prev => [...prev, { role: 'ai', content: fallback }]);
            if (!isLast) setStageIndex(nextStageIndex);
            else setSessionComplete(true);
        }
        setLoading(false);
    };

    return (
        <div className="py-6 font-['Inter'] animate-fade-in pb-32 space-y-16">
            {/* Header */}
            <header className="space-y-8">
                <Badge variant="solid" color="teal" size="sm" className="tracking-[8px] uppercase !bg-[#00a292]/10 !text-[#00a292]">AI Therapy Mode</Badge>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
                    <h1 className="font-['Manrope'] text-8xl font-bold text-[#091426] tracking-tighter uppercase leading-[0.85]">
                        Guided <br />
                        <span className="text-[#00a292] italic">Session.</span>
                    </h1>
                    <p className="text-xs text-gray-300 font-bold uppercase tracking-[4px] max-w-xs text-right leading-relaxed">
                        ⚠ This is not a medical diagnosis. Sakina provides emotional support only.
                    </p>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                {/* Session Stages */}
                <aside className="lg:col-span-3 space-y-4">
                    {SESSION_STAGES.map((stage, i) => (
                        <div key={stage.id} className={`flex items-center gap-6 px-8 py-6 rounded-[32px] transition-all ${i === stageIndex ? 'bg-[#091426] text-white' : i < stageIndex ? 'bg-[#00a292]/10 text-[#00a292]' : 'bg-white text-gray-300 border border-gray-50'}`}>
                            <span className="material-symbols-outlined text-2xl">{stage.icon}</span>
                            <div>
                                <p className="text-[9px] font-black uppercase tracking-[3px] opacity-50">Stage {i + 1}</p>
                                <p className="text-xs font-bold tracking-tight">{stage.label}</p>
                            </div>
                            {i < stageIndex && <span className="material-symbols-outlined text-xl ml-auto">check_circle</span>}
                        </div>
                    ))}
                </aside>

                {/* Conversation Area */}
                <div className="lg:col-span-9 bg-white rounded-[56px] shadow-sakina border border-gray-50 flex flex-col h-[700px]">
                    {/* Stage Indicator */}
                    <div className="px-16 pt-12 pb-8 border-b border-gray-50 flex items-center gap-6">
                        <div className="w-14 h-14 rounded-[24px] bg-[#091426] flex items-center justify-center text-[#00a292]">
                            <span className="material-symbols-outlined text-3xl">{currentStage.icon}</span>
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[5px] text-gray-300">Current Stage</p>
                            <h3 className="text-lg font-bold text-[#091426]">{currentStage.label}</h3>
                        </div>
                        <div className="ml-auto">
                            <div className="flex gap-2">
                                {SESSION_STAGES.map((_, i) => (
                                    <div key={i} className={`w-8 h-1.5 rounded-full ${i <= stageIndex ? 'bg-[#00a292]' : 'bg-gray-100'}`}></div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto px-16 py-10 space-y-8">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[75%] rounded-[32px] px-10 py-8 ${msg.role === 'ai' ? 'bg-[#f7f9fb] text-[#091426]' : 'bg-[#091426] text-white'}`}>
                                    {msg.role === 'ai' && (
                                        <p className="text-[9px] font-black uppercase tracking-[4px] text-[#00a292] mb-4">Sakina AI</p>
                                    )}
                                    <p className="text-base font-medium leading-relaxed">{msg.content}</p>
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-[#f7f9fb] px-10 py-8 rounded-[32px] flex gap-2 items-center">
                                    <div className="w-2 h-2 rounded-full bg-[#00a292] animate-bounce"></div>
                                    <div className="w-2 h-2 rounded-full bg-[#00a292] animate-bounce delay-100"></div>
                                    <div className="w-2 h-2 rounded-full bg-[#00a292] animate-bounce delay-200"></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    {!sessionComplete ? (
                        <div className="px-10 py-8 border-t border-gray-50 flex gap-4">
                            <input
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                                placeholder="Share openly, there is no judgment here..."
                                className="flex-1 bg-[#f7f9fb] rounded-[32px] px-10 py-6 text-sm font-medium text-[#091426] outline-none placeholder-gray-200"
                            />
                            <button
                                onClick={sendMessage}
                                className="w-20 h-20 bg-[#091426] text-white rounded-[28px] flex items-center justify-center hover:bg-[#00a292] transition-all shadow-xl flex-shrink-0"
                            >
                                <span className="material-symbols-outlined text-2xl">arrow_forward</span>
                            </button>
                        </div>
                    ) : (
                        <div className="px-16 py-10 border-t border-gray-50 text-center">
                            <p className="text-sm font-bold text-[#00a292] uppercase tracking-[4px]">✓ Session Complete — Well done for showing up for yourself today.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TherapySession;
