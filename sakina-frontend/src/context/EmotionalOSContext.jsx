import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { fetchSessionHistory, saveSession, syncLocalHistory } from '../services/api';


// 1. GLOBAL EVENT SYSTEM
const EventBus = {
    events: {},
    dispatch(event, data) {
        if (!this.events[event]) return;
        this.events[event].forEach(callback => callback(data));
    },
    subscribe(event, callback) {
        if (!this.events[event]) this.events[event] = [];
        this.events[event].push(callback);
        return () => {
            this.events[event] = this.events[event].filter(cb => cb !== callback);
        };
    }
};

const EmotionalOSContext = createContext();

// 2. GLOBAL STATE SYSTEM (The Brain)
const initialState = {
    currentMood: 'Balanced',
    stressLevel: 50,
    emotionalEnergy: 80,
    activeWorld: 'Equilibrium',
    activeSession: null,
    aiContext: {
        style: 'Gentle Friend',
        memory: [],
        tone: 'Balanced'
    },
    isPanicMode: false,
    history: [], // This will now persist to patient history
    lastEvent: null
};

const osReducer = (state, action) => {
    switch (action.type) {
        case 'REHYDRATE':
            return { ...state, ...action.payload };
        case 'SET_MOOD':
            return { 
                ...state, 
                currentMood: action.payload,
                activeWorld: action.world || state.activeWorld,
                lastEvent: 'mood_selected'
            };
        case 'SET_STRESS':
            return { ...state, stressLevel: action.payload, lastEvent: 'stress_changed' };
        case 'START_SESSION':
            return { ...state, activeSession: action.payload, lastEvent: 'session_started' };
        case 'COMPLETE_SESSION':
            const newSession = {
                ...action.payload,
                completedAt: new Date().toISOString(),
                moodBefore: state.currentMood
            };
            const updatedHistory = [newSession, ...state.history].slice(0, 50);
            
            localStorage.setItem('sakina_patient_history', JSON.stringify(updatedHistory));
            
            // Trigger background save if API is available (handled in emitEvent/useEffect)
            return { 
                ...state, 
                activeSession: null, 
                history: updatedHistory,
                lastEvent: 'session_completed'
            };

        case 'TOGGLE_PANIC':
            return { 
                ...state, 
                isPanicMode: action.payload,
                activeWorld: action.payload ? 'Empty Space' : state.activeWorld,
                lastEvent: action.payload ? 'panic_detected' : 'panic_resolved'
            };
        case 'UPDATE_AI_STYLE':
            return { 
                ...state, 
                aiContext: { ...state.aiContext, style: action.payload },
                lastEvent: 'ai_style_changed'
            };
        default:
            return state;
    }
};

export const EmotionalOSProvider = ({ children }) => {
    const [state, dispatch] = useReducer(osReducer, initialState);

    const emitEvent = useCallback((event, data) => {
        console.log(`[Emotional OS] Event: ${event}`, data);
        EventBus.dispatch(event, data);
        
        if (event === 'mood_selected') {
            const worlds = { 'Stressed': 'Ocean World', 'Anxious': 'Fog World', 'Overwhelmed': 'Empty Space', 'Tired': 'Night Sky', 'Calm': 'Forest World' };
            dispatch({ type: 'SET_MOOD', payload: data, world: worlds[data] });
        }
        if (event === 'panic_detected') dispatch({ type: 'TOGGLE_PANIC', payload: true });
    }, []);

    // Sync with Cloud & Rehydrate
    useEffect(() => {
        const syncData = async () => {
            const token = localStorage.getItem('sakina_token');
            const localHistory = JSON.parse(localStorage.getItem('sakina_patient_history') || '[]');
            const storedMood = localStorage.getItem('sakina_mood');

            if (token) {
                try {
                    // 1. Fetch cloud history
                    const cloudRes = await fetchSessionHistory();
                    const cloudHistory = cloudRes.data || [];

                    // 2. Migration: If we have local data but it's not in the cloud (heuristic)
                    if (localHistory.length > 0 && cloudHistory.length === 0) {
                        console.log('[Emotional OS] Migrating local history to cloud...');
                        await syncLocalHistory(localHistory);
                    }

                    dispatch({ 
                        type: 'REHYDRATE', 
                        payload: { 
                            history: cloudHistory.length > 0 ? cloudHistory : localHistory,
                            currentMood: storedMood || 'Balanced'
                        } 
                    });
                } catch (error) {
                    console.error('[Emotional OS] Cloud sync failed, falling back to local', error);
                    dispatch({ 
                        type: 'REHYDRATE', 
                        payload: { 
                            history: localHistory,
                            currentMood: storedMood || 'Balanced'
                        } 
                    });
                }
            } else {
                // Not logged in, use local storage only
                dispatch({ 
                    type: 'REHYDRATE', 
                    payload: { 
                        history: localHistory,
                        currentMood: storedMood || 'Balanced'
                    } 
                });
            }
        };

        syncData();
    }, []);

    // Monitor for COMPLETE_SESSION to save to cloud
    useEffect(() => {
        if (state.lastEvent === 'session_completed') {
            const token = localStorage.getItem('sakina_token');
            if (token && state.history.length > 0) {
                const latestSession = state.history[0];
                saveSession({
                    type: latestSession.type || latestSession.world || 'Session',
                    duration: latestSession.duration || 0,
                    moodBefore: latestSession.moodBefore,
                    moodAfter: latestSession.moodAfter || latestSession.mood || 'Balanced',
                    notes: latestSession.notes || ''
                }).catch(err => console.error('[Emotional OS] Failed to save session to cloud', err));
            }
        }
    }, [state.lastEvent, state.history]);


    return (
        <EmotionalOSContext.Provider value={{ state, dispatch, emitEvent, EventBus }}>
            {children}
        </EmotionalOSContext.Provider>
    );
};

export const useEmotionalOS = () => useContext(EmotionalOSContext);
