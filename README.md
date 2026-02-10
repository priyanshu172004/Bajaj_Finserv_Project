# BAJAJ API EndPoints

REST API for Chitkara University Qualifier 2026

## Endpoints

### POST /bfhl
Handles mathematical operations and AI queries

**Request Body Examples:**
```json
{"fibonacci": 7}
{"prime": [2,4,7,9,11]}
{"lcm": [12,18,24]}
{"hcf": [24,36,60]}
{"AI": "What is the capital city of Maharashtra?"}
```

### GET /health
Health check endpoint

## Setup

1. Clone repository
2. Run `npm install`
3. Set `GEMINI_API_KEY` in `.env` file
4. Run `npm start`

## Deployment

### Vercel
1. Login → New Project → Import repository
2. Add environment variable: `GEMINI_API_KEY`
3. Deploy

### Railway
1. New Project → Deploy from GitHub
2. Add environment variable: `GEMINI_API_KEY`
3. Deploy

### Render
1. New Web Service → Select repository
2. Add environment variable: `GEMINI_API_KEY`
3. Set start command: `npm start`
4. Deploy

## API Key Setup (Google Gemini)
1. Visit https://aistudio.google.com
2. Sign in with Google account
3. Click Get API Key
4. Create API key in project
5. Copy the key to `.env` file