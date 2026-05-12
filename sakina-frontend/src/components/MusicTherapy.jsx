import React, { useState, useEffect, useRef } from 'react';
import Badge from './Badge';
import { useEmotionalOS } from '../context/EmotionalOSContext.jsx';

// Free, direct-playable audio URLs (from publicly accessible sources)
const playlists = {
    Anxious: {
        label: 'Calm Ambient', icon: 'water', accentColor: '#6366f1',
        tracks: [
            { title: 'Ocean Waves', artist: 'Nature Healing', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/ocean-wave-1.mp3' },
            { title: 'Soft Rain', artist: 'Ambient Earth', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/rain-01.mp3' },
            { title: 'Light Wind', artist: 'Nature Sounds', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/wind-in-trees-1.mp3' },
        ]
    },
    Stressed: {
        label: 'Forest Immersion', icon: 'forest', accentColor: '#00a292',
        tracks: [
            { title: 'Forest Birds', artist: 'Earth Collective', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/birds-in-the-trees-1.mp3' },
            { title: 'Flowing Stream', artist: 'Nature Sounds', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/river-1.mp3' },
            { title: 'Rain on Leaves', artist: 'Ambient Forest', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/rain-02.mp3' },
        ]
    },
    Sad: {
        label: 'Gentle Healing', icon: 'music_note', accentColor: '#818cf8',
        tracks: [
            { title: 'Soft Waves', artist: 'Healing Tones', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/ocean-wave-2.mp3' },
            { title: 'Night Rain', artist: 'Calm Earth', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/rain-03.mp3' },
            { title: 'Gentle Wind', artist: 'Nature', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/wind-howl-1.mp3' },
        ]
    },
    Calm: {
        label: 'Focus Flow', icon: 'headphones', accentColor: '#fbbf24',
        tracks: [
            { title: 'Morning Birds', artist: 'Dawn Collection', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/birds-in-the-trees-2.mp3' },
            { title: 'Light Brook', artist: 'Forest Sound', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/river-2.mp3' },
            { title: 'Breeze', artist: 'Ambient Wind', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/wind-in-trees-2.mp3' },
        ]
    },
    Balanced: {
        label: 'Neural Balance', icon: 'spa', accentColor: '#00a292',
        tracks: [
            { title: 'Ocean Breath', artist: 'Nature Healing', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/ocean-wave-1.mp3' },
            { title: 'Forest Morning', artist: 'Earth Collective', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/birds-in-the-trees-1.mp3' },
            { title: 'Rain Flow', artist: 'Ambient Earth', duration: '∞', src: 'https://www.soundjay.com/nature/sounds/rain-01.mp3' },
        ]
    }
};

// Binaural/ambient tones generated via Web Audio API
const AMBIENT_TONES = [
    { id: 'delta', label: 'Delta Waves', icon: 'waves', desc: 'Deep sleep & restoration', hz: 2, color: 'bg-indigo-500/10 text-indigo-500' },
    { id: 'theta', label: 'Theta Calm', icon: 'water_drop', desc: 'Meditation & creativity', hz: 6, color: 'bg-teal-500/10 text-teal-500' },
    { id: 'alpha', label: 'Alpha Focus', icon: 'bolt', desc: 'Relaxed alertness', hz: 10, color: 'bg-amber-500/10 text-amber-500' },
    { id: 'rain', label: 'Rain', icon: 'thunderstorm', desc: 'White noise + calm', hz: 0, color: 'bg-blue-500/10 text-blue-500' },
    { id: 'fire', label: 'Campfire', icon: 'local_fire_department', desc: 'Warm & grounded', hz: 0, color: 'bg-orange-500/10 text-orange-500' },
    { id: 'space', label: 'Deep Space', icon: 'nebula', desc: 'Vast & peaceful', hz: 0.5, color: 'bg-purple-500/10 text-purple-500' },
];

const MusicTherapy = () => {
    const { state } = useEmotionalOS();
    const mood = state.currentMood || 'Balanced';
    const playlist = playlists[mood] || playlists['Balanced'];

    const [activeTrackIdx, setActiveTrackIdx] = useState(null);
    const [activeTone, setActiveTone] = useState(null);
    const [volume, setVolume] = useState(0.6);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);

    const audioRef = useRef(null);
    const audioCtxRef = useRef(null);
    const oscillatorRef = useRef(null);
    const gainNodeRef = useRef(null);

    // ─── HTML5 Audio (nature sounds) ───
    useEffect(() => {
        const audio = new Audio();
        audio.loop = true;
        audio.volume = volume;
        audioRef.current = audio;

        const tick = setInterval(() => {
            if (audioRef.current && !audioRef.current.paused) {
                setCurrentTime(t => t + 1);
            }
        }, 1000);

        return () => {
            audio.pause();
            clearInterval(tick);
        };
    }, []);

    const playTrack = (idx) => {
        stopTone();
        const track = playlist.tracks[idx];
        if (!audioRef.current) return;

        if (activeTrackIdx === idx && isPlaying) {
            audioRef.current.pause();
            setIsPlaying(false);
            return;
        }
        audioRef.current.src = track.src;
        audioRef.current.volume = volume;
        audioRef.current.play().then(() => {
            setActiveTrackIdx(idx);
            setIsPlaying(true);
            setCurrentTime(0);
        }).catch(() => {
            // Fallback: show user that external audio may be blocked
            setActiveTrackIdx(idx);
            setIsPlaying(false);
        });
    };

    // ─── Web Audio API (binaural / synthetic tones) ───
    const playTone = (tone) => {
        stopTrack();
        if (activeTone === tone.id) { stopTone(); return; }

        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        audioCtxRef.current = ctx;

        const gain = ctx.createGain();
        gain.gain.value = volume * 0.3;
        gain.connect(ctx.destination);
        gainNodeRef.current = gain;

        if (tone.hz > 0) {
            // Left channel base tone
            const oscL = ctx.createOscillator();
            oscL.type = 'sine';
            oscL.frequency.value = 200;

            // Right channel shifted by hz (creates binaural beat)
            const oscR = ctx.createOscillator();
            oscR.type = 'sine';
            oscR.frequency.value = 200 + tone.hz;

            const mergerL = ctx.createChannelMerger(2);
            oscL.connect(mergerL, 0, 0);
            oscR.connect(mergerL, 0, 1);
            mergerL.connect(gain);

            oscL.start(); oscR.start();
            oscillatorRef.current = [oscL, oscR];
        } else {
            // White noise for rain/fire/space
            const bufferSize = ctx.sampleRate * 2;
            const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

            const source = ctx.createBufferSource();
            source.buffer = noiseBuffer;
            source.loop = true;

            // Filter for different colors
            const filter = ctx.createBiquadFilter();
            filter.type = tone.id === 'rain' ? 'bandpass' : 'lowpass';
            filter.frequency.value = tone.id === 'fire' ? 400 : tone.id === 'rain' ? 1200 : 200;

            source.connect(filter);
            filter.connect(gain);
            source.start();
            oscillatorRef.current = [source];
        }

        setActiveTone(tone.id);
        setIsPlaying(true);
    };

    const stopTone = () => {
        if (oscillatorRef.current) {
            oscillatorRef.current.forEach(o => { try { o.stop(); } catch {} });
            oscillatorRef.current = null;
        }
        if (audioCtxRef.current) {
            audioCtxRef.current.close();
            audioCtxRef.current = null;
        }
        setActiveTone(null);
    };

    const stopTrack = () => {
        if (audioRef.current) audioRef.current.pause();
        setActiveTrackIdx(null);
        setIsPlaying(false);
    };

    const handleVolumeChange = (e) => {
        const v = parseFloat(e.target.value);
        setVolume(v);
        if (audioRef.current) audioRef.current.volume = v;
        if (gainNodeRef.current) gainNodeRef.current.gain.value = v * 0.3;
    };

    const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

    return (
        <div className="py-6 font-['Inter'] animate-fade-in space-y-20 pb-32">

            {/* Header */}
            <header className="space-y-8">
                <Badge variant="solid" color="teal" size="sm" className="tracking-[8px] uppercase !bg-[#00a292]/10 !text-[#00a292]">Sound Intelligence v3.0</Badge>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
                    <h1 className="font-['Manrope'] text-9xl font-bold text-[#091426] tracking-tighter uppercase leading-[0.8]">
                        Music <br />
                        <span className="text-[#00a292] italic">Therapy.</span>
                    </h1>
                    {/* Volume Control */}
                    <div className="bg-white rounded-[40px] px-10 py-8 shadow-sakina border border-gray-50 flex items-center gap-8">
                        <span className="material-symbols-outlined text-3xl text-gray-300">volume_up</span>
                        <input
                            type="range" min="0" max="1" step="0.05" value={volume}
                            onChange={handleVolumeChange}
                            className="w-40 accent-[#00a292]"
                        />
                        <span className="text-[10px] font-black uppercase tracking-[3px] text-gray-400">{Math.round(volume * 100)}%</span>
                    </div>
                </div>
                <p className="text-gray-400 text-xl font-medium max-w-xl opacity-70">
                    Mood detected: <strong className="text-[#091426]">{mood}</strong>. Playing healing sounds for your nervous system.
                </p>
            </header>

            {/* Now Playing Banner */}
            {(activeTrackIdx !== null || activeTone) && (
                <div className="bg-[#091426] rounded-[40px] px-16 py-10 flex items-center gap-8 animate-in slide-in-from-top-4 duration-500">
                    <div className="w-14 h-14 rounded-[20px] bg-[#00a292]/20 flex items-center justify-center">
                        <span className="material-symbols-outlined text-3xl text-[#00a292] animate-spin-slow">refresh</span>
                    </div>
                    <div className="flex-1">
                        <p className="text-[10px] font-black uppercase tracking-[5px] text-gray-400 mb-1">Now Playing</p>
                        <h3 className="text-xl font-bold text-white">
                            {activeTone
                                ? AMBIENT_TONES.find(t => t.id === activeTone)?.label
                                : activeTrackIdx !== null ? playlist.tracks[activeTrackIdx]?.title : ''}
                        </h3>
                    </div>
                    {activeTrackIdx !== null && (
                        <span className="text-sm font-bold text-[#00a292]">{formatTime(currentTime)}</span>
                    )}
                    <button onClick={() => { stopTrack(); stopTone(); }} className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-gray-400 hover:bg-rose-500 hover:text-white transition-all">
                        <span className="material-symbols-outlined">stop</span>
                    </button>
                </div>
            )}

            {/* Playlist */}
            <section>
                <div className="flex items-center justify-between mb-12">
                    <h2 className="text-4xl font-['Manrope'] font-bold text-[#091426] tracking-tighter uppercase">
                        AI Playlist: <span className="text-[#00a292]">{playlist.label}.</span>
                    </h2>
                    <Badge variant="subtle" color="teal" size="sm" className="tracking-[3px]">Auto for {mood}</Badge>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {playlist.tracks.map((track, i) => {
                        const active = activeTrackIdx === i && isPlaying && !activeTone;
                        return (
                            <div
                                key={i}
                                onClick={() => playTrack(i)}
                                className={`group relative bg-white rounded-[48px] p-12 shadow-sakina border cursor-pointer transition-all duration-500 hover:-translate-y-3 ${active ? 'border-[#00a292] shadow-sakina-lg' : 'border-gray-50'}`}
                            >
                                {active && <div className="absolute top-6 right-6 w-3 h-3 rounded-full bg-[#00a292] animate-ping"></div>}
                                <div className={`w-20 h-20 rounded-[32px] flex items-center justify-center mb-10 transition-all group-hover:rotate-12`}
                                    style={{ background: `${playlist.accentColor}15` }}>
                                    <span className="material-symbols-outlined text-4xl" style={{ color: playlist.accentColor }}>
                                        {active ? 'pause' : 'play_arrow'}
                                    </span>
                                </div>
                                <h3 className="text-2xl font-bold text-[#091426] mb-2">{track.title}</h3>
                                <p className="text-xs text-gray-400 uppercase tracking-[3px] mb-8">{track.artist}</p>
                                <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                                    <div className={`h-full transition-all ${active ? 'animate-progress' : 'w-0'}`} style={{ background: playlist.accentColor, width: active ? '40%' : '0' }}></div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Binaural / Ambient Tone Engine */}
            <section className="bg-[#091426] rounded-[64px] p-16 md:p-24 text-white relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#00a292]/10 to-transparent opacity-50"></div>
                <div className="relative z-10">
                    <Badge variant="solid" color="teal" size="sm" className="mb-10 !bg-white/10 tracking-[5px]">Neural Sound Healing Engine</Badge>
                    <h2 className="text-6xl font-['Manrope'] font-bold mb-4 tracking-tighter uppercase leading-[0.9]">
                        Binaural <span className="text-[#00a292]">Frequencies.</span>
                    </h2>
                    <p className="text-gray-400 mb-16 text-lg opacity-70 max-w-xl">
                        Tap a frequency to generate a healing tone in real-time. Works best with headphones.
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                        {AMBIENT_TONES.map((tone) => {
                            const active = activeTone === tone.id;
                            return (
                                <button
                                    key={tone.id}
                                    onClick={() => playTone(tone)}
                                    className={`p-8 rounded-[40px] flex flex-col items-center gap-4 transition-all border text-left ${active ? 'bg-[#00a292] border-[#00a292] shadow-[0_0_40px_rgba(0,162,146,0.3)] scale-105' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                                >
                                    <span className={`material-symbols-outlined text-4xl ${active ? 'text-white animate-pulse' : 'text-gray-400'}`}>{tone.icon}</span>
                                    <span className={`text-[10px] font-black uppercase tracking-[3px] ${active ? 'text-white' : 'text-gray-400'}`}>{tone.label}</span>
                                    {tone.hz > 0 && (
                                        <span className={`text-[9px] font-bold ${active ? 'text-white/80' : 'text-gray-500'}`}>{tone.hz} Hz</span>
                                    )}
                                    <span className={`text-[9px] ${active ? 'text-white/60' : 'text-gray-600'}`}>{tone.desc}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default MusicTherapy;
