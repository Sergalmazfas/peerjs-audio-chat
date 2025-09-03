# Guest Server Deployment Guide for Training Call

This guide describes how to deploy the Training Call MVP on a Guest server (e.g., Google Compute Engine or App Engine) to handle Twilio Media Streams and prepare for Deepgram integration. Local simulation is used for testing.

## Prerequisites
- Node.js 18+ installed.
- Project files copied to `guest-server/`:
  - `training-call/` (module files)
  - `server.js` (main server)
  - `package.json` (dependencies)
  - `.env` (secrets)

## Setup Secrets
1. Create `.env` in `guest-server/`:
   ```
   PEERJS_MODE=local
   PEERJS_PATH=/peerjs
   ICE_SERVERS_JSON=[{"urls":"stun:stun.l.google.com:19302"}]
   PORT=8080
   TWILIO_TOKEN=placeholder
   DEEPGRAM_API_KEY=placeholder
   ```
2. For production (e.g., Compute Engine):
   - Store secrets in Google Secret Manager:
     ```bash
     gcloud secrets create PEERJS_MODE --replication-policy=automatic
     echo -n "local" | gcloud secrets versions add PEERJS_MODE --data-file=-
     gcloud secrets create ICE_SERVERS_JSON --replication-policy=automatic
     echo -n '[{"urls":"stun:stun.l.google.com:19302"}]' | gcloud secrets versions add ICE_SERVERS_JSON --data-file=-
     gcloud secrets create TWILIO_TOKEN --replication-policy=automatic
     echo -n "<your-twilio-token>" | gcloud secrets versions add TWILIO_TOKEN --data-file=-
     gcloud secrets create DEEPGRAM_API_KEY --replication-policy=automatic
     echo -n "<your-deepgram-api-key>" | gcloud secrets versions add DEEPGRAM_API_KEY --data-file=-
     ```
   - Configure Compute Engine to access secrets:
     ```bash
     gcloud compute instances create guest-server \
       --service-account=<your-service-account> \
       --scopes=https://www.googleapis.com/auth/cloud-platform
     ```

## Deployment Steps
1. Copy project files to Guest server:
   ```bash
   mkdir -p guest-server
   cp -r training-call guest-server/
   cp server.js package.json .env guest-server/
   ```
2. Install dependencies:
   ```bash
   cd guest-server
   npm install
   ```
3. Start the server:
   ```bash
   node server.js
   ```
4. For production (Compute Engine):
   - Use `pm2` or `systemd` for process management:
     ```bash
     npm install -g pm2
     pm2 start server.js --name training-call
     ```

## Verification
- Open `http://<server-ip>:8080/training-call` in two browser tabs.
- Create a room, copy the invite link, and connect from another tab.
- Check:
  - Audio works in both directions.
  - Status shows `WebSocket connected`.
  - Server logs show:
    ```
    [WebSocket] Client connected to /guest-transcriber
    [WebSocket] Received audio chunk, size: [size]
    ```
  - Browser console shows `WebSocket message: Audio chunk received`.

## Local Testing
```bash
node server.js
# Open http://localhost:8080/training-call in two tabs
# Create room, test audio, check WebSocket logs
```

## Production Notes
- Use Compute Engine or App Engine for WebSocket support (Cloud Run does not support inbound WebSocket).
- Configure firewall to allow port 8080.
- For Twilio Media Streams:
  - Update `/guest-transcriber` to handle Twilio WebSocket.
  - Integrate with Deepgram WebSocket API for transcription.
