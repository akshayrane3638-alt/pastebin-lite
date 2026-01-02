# Pastebin Lite

A minimal Pastebin-like service built with Node.js and Express.

## Features
- Create text pastes
- Optional TTL expiry
- Optional max view limit
- Shareable links
- Safe HTML rendering
- Beautiful web UI

## Tech Stack
- Node.js
- Express
- Redis (Upstash recommended)

## Local Setup
```bash
npm install
export REDIS_URL=redis://default:[password]@[host]:[port]
npm start
```

Visit `http://localhost:3000` to access the web UI.

## Vercel Deployment

### 1. Set up Upstash Redis
1. Go to [upstash.com](https://upstash.com)
2. Sign up and create a new Redis database
3. Copy your Redis URL (looks like: `redis://default:password@host:port`)

### 2. Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### 3. Add Environment Variable
- In Vercel dashboard, go to your project Settings
- Add environment variable: `REDIS_URL` = your Upstash Redis URL
- Redeploy

## API Endpoints

### Create Paste
```bash
POST /api/pastes
Content-Type: application/json

{
  "content": "Your text here",
  "ttl_seconds": 3600,     // Optional: expires in 1 hour
  "max_views": 5           // Optional: auto-delete after 5 views
}
```

Response:
```json
{
  "id": "abc123",
  "url": "https://yourapp.vercel.app/p/abc123"
}
```

### Get Paste Data
```bash
GET /api/pastes/:id
```

### View Paste (HTML)
```bash
GET /p/:id
```

### Health Check
```bash
GET /api/healthz
```

## Testing

Set `TEST_MODE=1` and use `x-test-now-ms` header to control expiry:
```bash
curl -X POST http://localhost:3000/api/pastes \
  -H "Content-Type: application/json" \
  -H "x-test-now-ms: 1000000" \
  -d '{"content":"test","ttl_seconds":10}'
```

## Notes
- Pastes without TTL persist indefinitely
- View counts decrement on each access
- Content is HTML-escaped for security

