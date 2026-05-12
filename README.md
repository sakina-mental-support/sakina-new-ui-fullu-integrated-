# Sakina Mental Health Platform (Unified)

Welcome to the unified Sakina repository. This project integrates a high-intelligence Emotional AI with a modern mental health support platform.

## Project Structure
- **/sakina-frontend**: React/Vite application for the user interface.
- **/sakina-backend**: Node.js/Express server handling users, sessions, and logic.
- **/sakina-ai**: Python/Flask microservice running the Emotional AI (Groq/NVIDIA/Gemini).

## Quick Start

### 1. AI Microservice (Python)
```bash
cd sakina-ai
pip install -r requirements.txt
python flask_api.py
```
*Note: Requires valid API keys for Groq/NVIDIA in .env*

### 2. Backend (Node.js)
```bash
cd sakina-backend
npm install
npm start
```

### 3. Frontend (React)
```bash
cd sakina-frontend
npm install
npm run dev
```

## AI Multi-Modal Capabilities
- **Groq Llama 3.3**: Primary brain for ultra-fast empathetic chat.
- **NVIDIA DeepSeek V4**: Secondary brain for complex reasoning.
- **CNN Audio Processor**: Detects emotional intensity from voice.
- **World-Aware Atmosphere**: Adapts the AI tone to the active visual world (Ocean, Forest, etc).

---
*Created with care for mental well-being.*
