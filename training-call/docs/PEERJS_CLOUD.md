# PeerJS Cloud Key Guide

This document describes how to obtain a PeerJS Cloud key and configure the Training Call module to use PeerJS Cloud instead of the self-hosted ExpressPeerServer. **No actions are executed here; this is a guide only.**

## Why PeerJS Cloud?
- PeerJS Cloud provides managed signaling servers, reducing the need to maintain a self-hosted PeerJS server.
- Use only if self-hosted server (`PEERJS_MODE=local`) is insufficient (e.g., scalability or network issues).
- Default: Stay with self-hosted ExpressPeerServer (`/peerjs`).

## Obtaining a PeerJS Cloud Key
1. Visit the PeerJS Cloud dashboard: [https://peerjs.com/](https://peerjs.com/).
2. Sign up or log in to create an account.
3. Navigate to the "API Keys" or "Cloud Keys" section (check the latest dashboard UI).
4. Generate a new API key for your application.
5. Copy the key (e.g., `your-peerjs-cloud-key`).

## Configuring PeerJS Cloud
1. Store the key in Google Secret Manager (GSM):
   ```bash
   gcloud secrets create PEERJS_CLOUD_KEY --replication-policy=automatic
   echo -n "your-peerjs-cloud-key" | gcloud secrets versions add PEERJS_CLOUD_KEY --data-file=-
   ```
2. Update environment variables for Cloud Run:
   ```bash
   gcloud run services update talkhint \
     --region us-central1 \
     --set-secrets PEERJS_CLOUD_KEY=PEERJS_CLOUD_KEY:latest
   ```
3. Set `PEERJS_MODE` to `cloud`:
   ```bash
   gcloud secrets create PEERJS_MODE --replication-policy=automatic
   echo -n "cloud" | gcloud secrets versions add PEERJS_MODE --data-file=-
   gcloud run services update talkhint \
     --region us-central1 \
     --set-secrets PEERJS_MODE=PEERJS_MODE:latest
   ```
4. Update `training-call/server/config.js` to use the cloud key if `PEERJS_MODE=cloud`:
   ```js
   // training-call/server/config.js (example update)
   module.exports = {
     iceServers: (process.env.ICE_SERVERS_JSON && JSON.parse(process.env.ICE_SERVERS_JSON)) || [
       { urls: 'stun:stun.l.google.com:19302' }
     ],
     peerPath: process.env.PEERJS_PATH || '/peerjs',
     mode: process.env.PEERJS_MODE || 'local',
     key: process.env.PEERJS_CLOUD_KEY || undefined // Add cloud key
   };
   ```
5. Update `training-call/public/app.js` to use the cloud key:
   ```js
   // training-call/public/app.js (example update)
   fetch('/training-call/config')
     .then(res => res.json())
     .then(config => {
       peerConfig = config.peer;
       if (peerConfig.mode === 'cloud' && peerConfig.key) {
         peerConfig.key = peerConfig.key; // Use cloud key
       }
       status.textContent = `PeerJS mode: ${peerConfig.mode}`;
     });
   ```

## Fallback to Self-Hosted
- If no cloud key is available or `PEERJS_MODE=local`, the module uses the self-hosted ExpressPeerServer at `/peerjs`.
- No changes are required for self-hosted mode.

## Verification
- Check `/training-call/config` to confirm `mode: cloud` and presence of `key`.
- Test WebRTC call with `/training-call?room=<room-id>` in two browsers.
- Monitor Cloud Run logs for PeerJS connection errors:
  ```bash
  gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=talkhint" --limit=10
  ```

## Notes
- PeerJS Cloud may have usage limits or costs; check [https://peerjs.com/](https://peerjs.com/) for details.
- Prefer self-hosted mode for development and testing to avoid external dependencies.
