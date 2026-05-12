/**
 * Emotional Intervention Engine v6.0
 * Procedurally generates "State Shifts" using 6 core neural intervention systems.
 * No two shifts are identical.
 */

export const composeEmotionalShift = (state) => {
    const { currentMood, stressLevel, emotionalEnergy } = state;
    const profile = JSON.parse(localStorage.getItem('sakina_profile') || '{"name": "User"}');
    const userName = profile.name;

    // 🧩 1. INTERVENTION SYSTEM POOL
    const systems = {
        sensory_recal: [
            { id: 'sensory_rain', title: 'Sensory Recalibration', type: 'Sound Immersion', icon: 'water_drop', instruction: 'Listen to the rain. Watch the speed of your thoughts decrease.' },
            { id: 'sensory_light', title: 'Sensory Recalibration', type: 'Light Motion', icon: 'light_mode', instruction: 'Follow the glowing point. Let your nervous system sync.' }
        ],
        cognitive_interrupt: [
            { id: 'cog_color', title: 'Cognitive Interrupt', type: 'Pattern Break', icon: 'palette', instruction: 'Answer quickly: What color is your stress right now?' },
            { id: 'cog_freeze', title: 'Cognitive Interrupt', type: 'Mental Freeze', icon: 'ac_unit', instruction: 'STOP your thoughts completely for exactly 3 seconds. Now.' },
            { id: 'cog_object', title: 'Cognitive Interrupt', type: 'Deconstruction', icon: 'Layers', instruction: 'Visualize your anxiety as a solid cube. Now, watch it shatter.' }
        ],
        emotional_rewrite: [
            { id: 'rewrite_energy', title: 'Emotional Rewriting', type: 'Perspective Shift', icon: 'auto_fix_high', instruction: 'This anxiety is not a threat. It is just raw energy without a direction yet.' },
            { id: 'rewrite_neutral', title: 'Emotional Rewriting', type: 'Neutralization', icon: 'waves', instruction: 'Watch this feeling turn into a neutral color. It is just data.' }
        ],
        ns_hack: [
            { id: 'hack_shock', title: 'Nervous System Hack', type: 'Cold Reset', icon: 'bolt', instruction: 'Visualizing a cold immersion. Feel the instant system reset.' },
            { id: 'hack_mismatch', title: 'Nervous System Hack', type: 'Rhythm Mismatch', icon: 'Alt_route', instruction: 'Follow the unpredictable pulse to break the stress pattern.' }
        ],
        env_escape: [
            { id: 'escape_fog', title: 'Environmental Escape', type: 'Atmospheric Immersion', world: 'Fog World', icon: 'cloud', instruction: 'Entering the Fog. The world outside no longer exists.' },
            { id: 'escape_underwater', title: 'Environmental Escape', type: 'Silence Immersion', world: 'Ocean World', icon: 'water', instruction: 'Descending into underwater silence. Total pressure relief.' }
        ],
        reality_shift: [
            { id: 'shift_fade', title: 'Micro Reality Shift', type: 'UI Dissolve', icon: 'blur_on', instruction: 'Your stress is becoming smaller and more transparent with every breath.' },
            { id: 'shift_smoke', title: 'Micro Reality Shift', type: 'Thought Smoke', icon: 'air', instruction: 'Watch your heavy thoughts fade away like thin smoke.' }
        ]
    };

    // 🔄 STOCHASTIC COMPOSER
    const getSystem = (type) => systems[type][Math.floor(Math.random() * systems[type].length)];

    const blocks = [];
    
    // Logic: Assemble a 3-block intervention based on mood
    if (stressLevel > 70) {
        blocks.push(getSystem('ns_hack'));
        blocks.push(getSystem('sensory_recal'));
        blocks.push(getSystem('reality_shift'));
    } else if (currentMood === 'Anxious' || currentMood === 'Overwhelmed') {
        blocks.push(getSystem('cognitive_interrupt'));
        blocks.push(getSystem('env_escape'));
        blocks.push(getSystem('emotional_rewrite'));
    } else {
        blocks.push(getSystem('sensory_recal'));
        blocks.push(getSystem('reality_shift'));
        blocks.push(getSystem('cognitive_interrupt'));
    }

    // 🌌 THEME & WORLD
    const worlds = {
        'Stressed': { world: 'Ocean World', color: 'teal' },
        'Anxious': { world: 'Fog World', color: 'indigo' },
        'Overwhelmed': { world: 'Empty Space', color: 'slate' },
        'Tired': { world: 'Night Sky', color: 'navy' },
        'Calm': { world: 'Forest World', color: 'emerald' }
    };
    const theme = worlds[currentMood] || worlds['Stressed'];

    return {
        id: `shift-${Date.now()}`,
        title: `${userName}'s ${currentMood} Shift`,
        world: theme.world,
        color: theme.color,
        blocks: blocks,
        description: `I am shifting your mental state for the next 90 seconds. We are entering the ${theme.world} for a ${blocks[0].type}.`,
        imageUrl: `https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1000&auto=format&fit=crop`,
        intensity: stressLevel,
        moodBefore: currentMood
    };
};
