import os
import json
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import asyncio
import edge_tts
import base64
import tempfile

# Try to load .env, fallback to .env.example if missing
if not os.path.exists('.env') and os.path.exists('.env.example'):
    load_dotenv('.env.example', override=True)
else:
    load_dotenv(override=True)

from emotion_detector import EmotionDetector

app = Flask(__name__)
CORS(app)

# Initialize the detector
# We prioritize Gemini if configured in .env, otherwise OpenAI
detector = EmotionDetector()

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy' if detector.provider else 'degraded',
        'provider': detector.provider,
        'tts_engine': 'connected', # edge-tts is always available as a library
        'model_version': '4.5.0-emotional-os',
        'capabilities': ['contextual_memory', 'persona_mapping', 'world_awareness', 'edge_tts']
    })

@app.route('/api/tts', methods=['POST'])
def tts():
    data = request.json
    if not data or 'text' not in data:
        return jsonify({'error': 'Missing text field'}), 400
    
    text = data['text']
    persona = data.get('persona', 'Gentle Friend')
    voice = detector.get_voice_for_persona(persona)

    
    try:
        # Use edge-tts to generate audio
        async def generate_audio():
            communicate = edge_tts.Communicate(text, voice)
            with tempfile.NamedTemporaryFile(delete=False, suffix='.mp3') as tmp_file:
                tmp_path = tmp_file.name
            
            await communicate.save(tmp_path)
            
            with open(tmp_path, 'rb') as audio_file:
                audio_base64 = base64.b64encode(audio_file.read()).decode('utf-8')
            
            os.unlink(tmp_path)
            return audio_base64

        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        audio_b64 = loop.run_until_complete(generate_audio())
        
        return jsonify({
            'success': True,
            'audio_base64': audio_b64,
            'format': 'mp3'
        })
    except Exception as e:
        print(f"TTS Error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    if not data or 'text' not in data:
        return jsonify({'error': 'Missing text field'}), 400
    
    text = data['text']
    context = data.get('context', {}) # Extract rich context from frontend
    
    try:
        # 1. Detect emotion (Text-based)
        emotion_result = detector.detect_text_emotion(text)
        
        # 2. Generate response using full contextual awareness
        history = data.get('history', [])
        response_text = detector.generate_response(text, emotion_result, context, history)
        
        return jsonify({
            'emotion': emotion_result,
            'response': response_text,
            'context_processed': True
        })
    except Exception as e:
        print(f"Error processing chat: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # Run on port 5001 to avoid conflicting with Node.js on 5000
    app.run(host='127.0.0.1', port=5001, debug=False, threaded=True)
