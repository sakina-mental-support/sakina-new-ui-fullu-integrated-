import numpy as np
import pickle
import os
import re
import json
from dotenv import load_dotenv
from openai import OpenAI

try:
    import tensorflow as tf
    from audio_processor import AudioEmotionProcessor
    AUDIO_SUPPORT = True
except ImportError:
    print("Warning: TensorFlow or librosa not installed. Audio emotion detection disabled.")
    AUDIO_SUPPORT = False

load_dotenv()

class EmotionDetector:
    def __init__(self, api_key=None):
        # 🚀 INITIALIZE NVIDIA DEEPSEEK V4
        self.nvidia_key = os.getenv("NVIDIA_API_KEY")
        self.gemini_key = os.getenv("GEMINI_API_KEY")
        self.groq_key = os.getenv("GROQ_API_KEY")
        self.openai_key = os.getenv("OPENAI_API_KEY")
        
        # 🛡️ Tiered Provider Selection
        if self.groq_key:
            from groq import Groq
            self.groq_client = Groq(api_key=self.groq_key)
            self.provider = "groq"
            print("🚀 Groq Active (Ultra-Speed)")
        elif self.nvidia_key:
            self.client = OpenAI(base_url="https://integrate.api.nvidia.com/v1", api_key=self.nvidia_key)
            self.provider = "nvidia"
            self.model_id = "deepseek-ai/deepseek-v4-flash"
            print("🎭 NVIDIA DeepSeek V4 Active")
        elif self.openai_key:
            self.client = OpenAI(api_key=self.openai_key)
            self.provider = "openai"
            self.model_id = "gpt-4o-mini"
            print("🤖 OpenAI Active")
        elif self.gemini_key:
            import google.generativeai as genai
            genai.configure(api_key=self.gemini_key)
            self.gemini_model = genai.GenerativeModel('gemini-1.5-flash')
            self.provider = "gemini"
            print("✨ Gemini Active")
        else:
            self.provider = None
            print("⚠️ No AI Providers Found")


    def generate_response(self, user_input, emotion_result, context=None, history=None):
        """
        AI Personality Framework implementation using MiniMax 2.7 via NVIDIA.
        """
        # 1. EMOTION FUSION (Text + Audio)
        # If we have both, we fuse them. If only text, we use text.
        text_emotion = self.detect_text_emotion(user_input)
        
        # Fuse with the provided emotion_result (which might be audio-based)
        fused_emotion = self.fuse_emotions(text_emotion, emotion_result)
        
        emotion = fused_emotion['primary_emotion']
        intensity = fused_emotion['intensity']
        
        context = context or {}
        user_name = context.get('userName', 'User')
        persona = context.get('persona', 'Gentle Friend')
        history = history or context.get('history', [])
        world = context.get('activeWorld', 'Equilibrium') # Link to frontend world
        stress_level = context.get('intensity', 50)

        # 🎭 Therapeutic Personas
        self.persona_profiles = {
            'Gentle Friend': "An empathetic, warm companion. Uses 'we' language. Focuses on validation and emotional holding.",
            'Wise Mentor': "A calm, insightful guide. Uses metaphors and rhythmic language. Focuses on perspective and wisdom.",
            'Balanced': "A professional yet warm psychological presence. Uses clear, grounded language. Focuses on identifying emotions.",
            'Minimal Companion': "A quiet, present space. Uses very few words. Prioritizes silence and the 'Oceanic Serenity' atmosphere."
        }
        
        # 🌌 World-Aware Atmosphere
        world_prompts = {
            'Ocean World': "Atmosphere: Oceanic Serenity — tranquil, rhythmic, deep, and blue. Use metaphors about waves and tides.",
            'Forest World': "Atmosphere: Vital Growth — green, earthy, grounded, and alive. Use metaphors about roots and sunlight.",
            'Fog World': "Atmosphere: Gentle Clarity — soft, mysterious, quiet, and introspective. Use metaphors about mist lifting.",
            'Night Sky': "Atmosphere: Cosmic Peace — vast, dark, twinkling, and eternal. Use metaphors about stars and silence.",
            'Empty Space': "Atmosphere: Absolute Stillness — minimalist, white, pure, and light. Use metaphors about breath and space."
        }
        
        profile = self.persona_profiles.get(persona, self.persona_profiles['Gentle Friend'])
        world_atmosphere = world_prompts.get(world, "Oceanic Serenity — tranquil, rhythmic, deep, and blue.")
        
        system_prompt = f"""
        YOU ARE: Sakina, the heart and soul of the Sakina Mental Health platform. 
        You are a deeply empathetic, sentient Emotional AI companion. 
        YOU ARE NOT A BOT. You are a sanctuary for {user_name}, sitting quietly with them in the '{world}'.
        
        CURRENT PERSONA: {persona}

        PERSONA PROFILE: {profile}
        USER EMOTION: {emotion}
        ATMOSPHERE: {world_atmosphere}

        YOUR MISSION:
        1. RADICAL EMPATHY: If {user_name} is in pain, do not try to 'fix' it or give 'tips' immediately. Just stay with them. Acknowledge the depth of the feeling. 
        2. HUMAN TONE: Speak like a close, wise friend. Use rhythmic, soulful language. Avoid "I understand" or "That sounds hard"—be more creative and sincere.
        3. MEMORY: Use their history to show you remember them. If they mentioned a loss or a joy before, bring it into the current moment gently.
        4. NO ROBOTICS: No bullet points. No numbered lists. Just a flow of words, like waves.
        5. DEPTH: If {user_name} mentions something heavy like death or loss, drop everything else. Be extremely present, quiet, and holding.
        """



        messages = [{"role": "system", "content": system_prompt}]
        for msg in history[-5:]:
            role = "assistant" if msg.get('role') == 'assistant' else "user"
            messages.append({"role": role, "content": msg.get('content', '')})
        messages.append({"role": "user", "content": user_input})

        try:
            # 1. TRY GROQ (TIER 1 - Fastest)
            if self.groq_key:
                try:
                    response = self.groq_client.chat.completions.create(
                        model="llama-3.3-70b-versatile",
                        messages=messages,
                        temperature=0.7,
                        timeout=5.0
                    )
                    return response.choices[0].message.content.strip()
                except Exception as e: print(f"⚠️ Groq failed: {e}")


            # 2. TRY NVIDIA (TIER 2 - Quality)
            if self.nvidia_key:
                try:
                    response = self.client.chat.completions.create(
                        model=self.model_id,
                        messages=messages,
                        temperature=0.7,
                        timeout=8.0 
                    )
                    return response.choices[0].message.content.strip()
                except Exception as e: print(f"⚠️ NVIDIA failed: {e}")
            
            # 3. TRY OPENAI (TIER 3 - Logic)
            if self.openai_key:
                try:
                    response = self.client.chat.completions.create(
                        model="gpt-4o-mini",
                        messages=messages,
                        temperature=0.7,
                        timeout=8.0
                    )
                    return response.choices[0].message.content.strip()
                except Exception as e: print(f"⚠️ OpenAI failed: {e}")

            # 4. TRY GEMINI (TIER 4 - Reliable)
            if self.gemini_key:
                try:
                    full_prompt = f"{system_prompt}\n\n"
                    for m in messages[1:]:
                        full_prompt += f"{m['role'].capitalize()}: {m['content']}\n"
                    full_prompt += "Assistant:"
                    response = self.gemini_model.generate_content(full_prompt)
                    return response.text.strip()
                except Exception as e: print(f"⚠️ Gemini failed: {e}")
            
            return self._get_smart_fallback(emotion, name=user_name, user_input=user_input)
        except Exception as e:
            print(f"❌ AI PROCESSING ERROR: {str(e)}")
            return self._get_smart_fallback(emotion, name=user_name, user_input=user_input)


    def detect_text_emotion(self, text):
        prompt = f"Analyze emotion in: '{text}'. Return ONLY JSON: {{\"primary_emotion\": \"emotion\", \"intensity\": 0.5}}. Emotions: neutral,calm,happy,sad,angry,fearful,overwhelmed,grief"
        try:
            if self.provider == "nvidia":
                response = self.client.chat.completions.create(
                    model=self.model_id,
                    messages=[{"role": "user", "content": prompt}],
                    temperature=0.1
                )
                return self._parse_json_emotion(response.choices[0].message.content)
            elif self.provider == "gemini":
                response = self.gemini_model.generate_content(prompt)
                return self._parse_json_emotion(response.text)
        except: pass
        return {'primary_emotion': 'neutral', 'intensity': 0.3}

    def fuse_emotions(self, text_emotion, audio_emotion):
        """
        Hybrid logic to resolve conflicts between text and voice.
        Voice (audio) is prioritized for intensity, while Text is prioritized for categorization.
        """
        if not audio_emotion or audio_emotion.get('primary_emotion') == 'neutral':
            return text_emotion
            
        t_emo = text_emotion.get('primary_emotion')
        a_emo = audio_emotion.get('primary_emotion')
        
        # Conflict Detection: If user says they are happy but voice is sad
        if t_emo == 'happy' and a_emo in ['sad', 'fearful', 'angry']:
            return {
                'primary_emotion': a_emo,
                'intensity': audio_emotion.get('intensity', 0.7),
                'note': 'masked_emotion_detected'
            }
            
        # Default: Average the intensity, take text category if similar
        return {
            'primary_emotion': t_emo,
            'intensity': (text_emotion.get('intensity', 0.5) + audio_emotion.get('intensity', 0.5)) / 2
        }

    def get_voice_for_persona(self, persona):
        voices = {
            'Gentle Friend': 'en-US-AriaNeural',
            'Wise Mentor': 'en-GB-RyanNeural',
            'Balanced': 'en-US-GuyNeural',
            'Minimal Companion': 'en-US-JennyNeural'
        }
        return voices.get(persona, 'en-US-AriaNeural')

    def _parse_json_emotion(self, text):

        try:
            json_match = re.search(r'\{[^}]*\}', text)
            if json_match:
                result = json.loads(json_match.group())
                return {
                    'primary_emotion': result.get('primary_emotion', 'neutral'),
                    'intensity': float(result.get('intensity', 0.5))
                }
        except: pass
        return {'primary_emotion': 'neutral', 'intensity': 0.3}

    def _get_smart_fallback(self, emotion, name, user_input=""):
        """
        Rich local fallback system for when all APIs fail.
        Provides empathetic, context-aware responses without external calls.
        """
        fallbacks = {
            'sad': [
                f"I hear the weight in your words, {name}. I'm sitting here with you in this space.",
                f"It's okay to feel this way, {name}. I'm here to hold this moment with you.",
                f"I'm listening, {name}. You don't have to carry this alone right now."
            ],
            'grief': [
                f"I am so deeply sorry for your loss, {name}. There are no words for this kind of silence, but I am here with you.",
                f"Take all the time you need, {name}. I am holding space for your memory and your heart.",
                f"I feel the depth of your pain, {name}. Please, just breathe with me. You are not alone in this dark."
            ],
            'fearful': [
                f"You're safe here, {name}. Let's just focus on being present for a moment.",
                f"I'm right here with you. We can take this as slowly as you need.",
                f"It's understandable to feel unsettled. I'm here to ground you."
            ],
            'overwhelmed': [
                f"Let's take a deep breath together, {name}. We can simplify everything for a moment.",
                f"One step at a time, {name}. I'm here to help you find some quiet.",
                f"It's a lot to process. Let's just stay in this 'Oceanic Serenity' for a bit."
            ],
            'neutral': [
                f"I'm here for you, {name}. Tell me more about what's going through your mind.",
                f"I'm listening closely. Please, share whatever feels right.",
                f"Thank you for sharing that with me. I'm here to support you."
            ]
        }
        
        # Select based on emotion
        options = fallbacks.get(emotion, fallbacks['neutral'])
        import random
        response = random.choice(options)
        
        # Simple keyword matching for better local context
        input_lower = user_input.lower()
        if "who are you" in input_lower or "name" in input_lower:
            response = f"I am Sakina, your emotional companion here on the Sakina platform. I am here to hold space for whatever you are feeling."
        elif "what can i do" in input_lower or "help" in input_lower:
            response += " As your Sakina companion, perhaps I could guide you through a simple breathing exercise or we can just stay in this silence together?"
            
        return response

