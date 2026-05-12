import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useEmotionalOS } from '../context/EmotionalOSContext.jsx';
import { sendChatMessage } from '../services/api';
import Badge from './Badge';

const QUICK_PROMPTS = [
    { label: "I feel anxious", icon: "sentiment_worried" },
    { label: "Help me calm down", icon: "self_improvement" },
    { label: "I can't stop overthinking", icon: "sync_problem" },
    { label: "I feel overwhelmed", icon: "warning" },
    { label: "I need a breathing exercise", icon: "air" },
];

const DISTRESS_KEYWORDS = ['panic', 'can\'t breathe', 'help me', 'breaking down', 'suicidal', 'can\'t cope', 'emergency', 'falling apart'];

const personaRules = {
    'Gentle Friend':       { tone: 'Warm, soft, supportive.', icon: 'favorite',    avatar: '🪴' },
    'Calm Therapist':      { tone: 'Grounded, reflective.',   icon: 'psychology',  avatar: '🧠' },
    'Motivational Coach':  { tone: 'Encouraging, energetic.', icon: 'bolt',        avatar: '⚡' },
    'Scientific Guide':    { tone: 'Evidence-based, logical.',icon: 'biotech',     avatar: '🧬' },
    'Minimal Companion':   { tone: 'Short, quiet, minimal.',  icon: 'potted_plant',avatar: '🍃' },
};

const ChatPage = () => {
    const { user } = useAuth();
    const { state, dispatch, emitEvent } = useEmotionalOS();
    const { currentMood, aiContext } = state;
    const { style: aiStyle } = aiContext;
    const profile = JSON.parse(localStorage.getItem('sakina_profile') || '{}');
    const userName = profile.name || user?.name || 'there';

    const [messages, setMessages] = useState([{
        id: 1,
        text: `Hi ${userName}. I've detected your current state as **${currentMood}** — I'm here with you. What would you like to explore today?`,
        isSent: false,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [emergencyMode, setEmergencyMode] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

    const checkForDistress = (text) => DISTRESS_KEYWORDS.some(kw => text.toLowerCase().includes(kw));

    const handleSend = async (textOverride = null) => {
        const text = (textOverride ?? inputValue).trim();
        if (!text || isLoading) return;

        // 🚨 Emergency Detection
        if (checkForDistress(text)) {
            setEmergencyMode(true);
            emitEvent('panic_detected', { source: 'chat' });
        }

        const userMsg = { id: Date.now(), text, isSent: true, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
        setMessages(prev => [...prev, userMsg]);
        setInputValue("");
        setIsLoading(true);
        emitEvent('ai_message_sent', { text });

        try {
            setMessages(prev => [...prev, { id: 'thinking', isLoading: true, isSent: false }]);

            const context = {
                mood: currentMood,
                intensity: state.stressLevel,
                energy: state.emotionalEnergy,
                persona: aiStyle,
                userName,
                activeWorld: state.activeWorld,

                history: messages.slice(-6).map(m => ({ role: m.isSent ? 'user' : 'assistant', content: m.text })),
                emergencyMode,
            };

            const res = await sendChatMessage(text, context);
            setMessages(prev => prev.filter(m => m.id !== 'thinking'));

            const reply = res?.data?.response || getFallback(currentMood, userName, emergencyMode);
            setMessages(prev => [...prev, { id: Date.now() + 1, text: reply, isSent: false, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
        } catch {
            setMessages(prev => prev.filter(m => m.id !== 'thinking').concat({ id: Date.now() + 1, text: getFallback(currentMood, userName, emergencyMode), isSent: false, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }));
        } finally { setIsLoading(false); }
    };

    const getFallback = (mood, name, emergency) => {
        if (emergency) return `${name}, I'm right here with you. Let's breathe together. Inhale slowly for 4 counts... hold for 4... exhale for 4. You are safe. Do you want to try a quick grounding exercise?`;
        const map = { sad: `I hear you, ${name}. You don't have to be okay right now.`, anxious: `Let's slow things down, ${name}. What's the loudest thought right now?`, stressed: `I feel your pressure, ${name}. Let's simplify one thing at a time.` };
        return map[mood] || `I'm here for you, ${name}. Tell me more.`;
    };

    return (
        <div className="flex flex-col h-[calc(100vh-120px)] bg-transparent overflow-hidden py-4 animate-fade-in font-['Inter']">

            {/* 🚨 EMERGENCY CALM BANNER */}
            {emergencyMode && (
                <div className="mx-6 mb-6 p-8 bg-rose-50 rounded-[32px] border-2 border-rose-200 flex items-center gap-8 animate-in slide-in-from-top-4">
                    <div className="w-16 h-16 bg-rose-500 rounded-[20px] flex items-center justify-center flex-shrink-0">
                        <span className="material-symbols-outlined text-white text-3xl animate-pulse">emergency</span>
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-black text-rose-600 uppercase tracking-[4px] mb-1">Emergency Calm Mode Active</p>
                        <p className="text-xs text-rose-400 font-medium">I've detected high distress. Sakina is switching to immediate grounding support.</p>
                    </div>
                    <button onClick={() => setEmergencyMode(false)} className="text-rose-300 hover:text-rose-500">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
            )}

            {/* Persona HUD */}
            <div className="flex items-center justify-between px-6 md:px-10 mb-8">
                <div className="flex items-center gap-6">
                    <div className="relative">
                        <div className="w-16 h-16 rounded-[24px] bg-white shadow-sakina flex items-center justify-center text-3xl border border-gray-100">
                            {personaRules[aiStyle]?.avatar}
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#00a292] rounded-full border-2 border-[#f7f9fb] animate-pulse"></div>
                        </div>
                    </div>
                    <div>
                        <h2 className="text-2xl font-['Manrope'] font-bold text-[#091426] uppercase tracking-tight">{aiStyle}</h2>
                        <div className="flex items-center gap-3">
                            <Badge variant="subtle" color="teal" size="xs" className="tracking-[3px]">{currentMood}</Badge>
                            <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">MiniMax 2.7 Active</span>
                        </div>
                    </div>
                </div>
                <div className="flex bg-white/60 backdrop-blur-md p-2 rounded-[20px] border border-white shadow-sm gap-1">
                    {Object.keys(personaRules).map(p => (
                        <button key={p} onClick={() => dispatch({ type: 'UPDATE_AI_STYLE', payload: p })} title={p}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${aiStyle === p ? 'bg-[#091426] text-white shadow-lg' : 'text-gray-300 hover:text-[#00a292]'}`}>
                            <span className="material-symbols-outlined text-lg">{personaRules[p].icon}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Quick Prompts */}
            {messages.length < 3 && (
                <div className="px-6 md:px-10 mb-6 flex gap-3 flex-wrap">
                    {QUICK_PROMPTS.map((q, i) => (
                        <button key={i} onClick={() => handleSend(q.label)}
                            className="flex items-center gap-3 px-6 py-3 bg-white rounded-[20px] border border-gray-100 text-sm font-bold text-[#091426] shadow-sm hover:border-[#00a292] hover:text-[#00a292] transition-all">
                            <span className="material-symbols-outlined text-lg">{q.icon}</span>
                            {q.label}
                        </button>
                    ))}
                </div>
            )}

            {/* Chat Surface */}
            <div className="flex-1 overflow-y-auto px-6 md:px-10 space-y-8 pb-6">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.isSent ? 'justify-end' : 'justify-start'} items-end gap-4`}>
                        {!msg.isSent && (
                            <div className="w-10 h-10 rounded-2xl bg-white shadow-sm flex items-center justify-center text-xl shrink-0 mb-2 border border-gray-50">
                                {personaRules[aiStyle]?.avatar}
                            </div>
                        )}
                        <div className={`max-w-[80%] md:max-w-[65%]`}>
                            <div className={`px-8 py-6 rounded-[36px] text-[16px] font-medium leading-relaxed ${msg.isSent ? 'bg-[#091426] text-white rounded-br-none shadow-2xl shadow-[#091426]/10' : 'bg-white text-[#091426] rounded-bl-none border border-gray-100 shadow-sm'}`}>
                                {msg.isLoading ? (
                                    <div className="flex gap-2 items-center h-8">
                                        <div className="w-2 h-2 bg-[#00a292] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                        <div className="w-2 h-2 bg-[#00a292] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                        <div className="w-2 h-2 bg-[#00a292] rounded-full animate-bounce"></div>
                                    </div>
                                ) : msg.text}
                            </div>
                            {msg.timestamp && <p className={`text-[10px] font-bold text-gray-300 mt-2 uppercase tracking-widest ${msg.isSent ? 'text-right' : 'text-left'} px-4`}>{msg.timestamp}</p>}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Floating Input */}
            <div className="px-6 md:px-10 pb-4 pt-2">
                <div className="relative flex items-center">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                        placeholder={`Speak freely with your ${aiStyle}...`}
                        className="w-full bg-white/90 backdrop-blur-xl border border-gray-100 rounded-[56px] py-8 pl-12 pr-24 text-lg font-medium text-[#091426] outline-none focus:border-[#00a292]/30 transition-all shadow-xl placeholder:text-gray-200"
                    />
                    <button
                        onClick={() => handleSend()}
                        disabled={!inputValue.trim() || isLoading}
                        className={`absolute right-6 w-14 h-14 rounded-[20px] flex items-center justify-center transition-all ${inputValue.trim() && !isLoading ? 'bg-[#091426] text-white shadow-xl hover:scale-110 active:scale-95' : 'bg-gray-50 text-gray-200'}`}
                    >
                        <span className="material-symbols-outlined text-2xl">north</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChatPage;