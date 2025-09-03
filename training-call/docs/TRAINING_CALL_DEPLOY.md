# Training Call Deployment Guide

This guide describes how to deploy the Training Call module on Google Cloud Run, either integrated with the main TalkHint service or as a separate service. **No deployment is executed here; this is a setup guide.**

## Option A: Integrated with TalkHint Service

- **Description**: The Training Call module runs within the existing TalkHint container (single Cloud Run service).
- **Requirements**:
  - Existing TalkHint Cloud Run service with Node.js runtime.
  - `training-call/` module included in the codebase.
  - No additional secrets required if `PEERJS_MODE=local`.
- **Deployment Steps**:
  1. Ensure `training-call/` is included in the repository.
  2. Update `Dockerfile` to include `training-call/package.json` dependencies:
     ```dockerfile
     COPY training-call/package.json training-call/
     RUN npm install --prefix training-call
     ```
  3. Deploy to existing Cloud Run service:
     ```bash
     gcloud run deploy talkhint \
       --source . \
       --region us-central1 \
       --allow-unauthenticated
     ```
  4. Verify endpoint: `https://<talkhint-service-url>/training-call`.

## Option B: Separate Service (talkhint-training)

- **Description**: The Training Call module runs as a standalone Cloud Run service.
- **Requirements**:
  - Separate Docker image for `training-call/`.
  - Dedicated Cloud Run service named `talkhint-training`.
- **Deployment Steps**:
  1. Create a `Dockerfile` in `training-call/`:
     ```dockerfile
     FROM node:18
     WORKDIR /app
     COPY training-call/package.json .
     RUN npm install
     COPY training-call/ .
     COPY server.js .
     EXPOSE 8080
     CMD ["node", "server.js"]
     ```
  2. Build and push Docker image:
     ```bash
     gcloud builds submit --tag gcr.io/<project-id>/talkhint-training .
     ```
  3. Deploy to Cloud Run:
     ```bash
     gcloud run deploy talkhint-training \
       --image gcr.io/<project-id>/talkhint-training \
       --region us-central1 \
       --allow-unauthenticated
     ```
  4. Verify endpoint: `https://<talkhint-training-service-url>/training-call`.

## Secrets in Google Secret Manager (GSM)

- **When Needed**: Secrets are required only if `PEERJS_MODE=cloud` or custom TURN servers are used.
- **Setup Secrets**:
  ```bash
  # Create secret for PEERJS_MODE
  gcloud secrets create PEERJS_MODE --replication-policy=automatic
  echo -n "local" | gcloud secrets versions add PEERJS_MODE --data-file=-

  # Create secret for ICE_SERVERS_JSON
  gcloud secrets create ICE_SERVERS_JSON --replication-policy=automatic
  echo -n '[{"urls":"stun:stun.l.google.com:19302"}]' | gcloud secrets versions add ICE_SERVERS_JSON --data-file=-

  # (Optional) Create secret for PEERJS_CLOUD_KEY (if mode=cloud)
  gcloud secrets create PEERJS_CLOUD_KEY --replication-policy=automatic
  echo -n "<your-peerjs-cloud-key>" | gcloud secrets versions add PEERJS_CLOUD_KEY --data-file=-
  ```
- **Attach Secrets to Cloud Run**:
  ```bash
  gcloud run services update talkhint \
    --region us-central1 \
    --set-secrets PEERJS_MODE=PEERJS_MODE:latest,ICE_SERVERS_JSON=ICE_SERVERS_JSON:latest
  ```

## GitHub Actions (Example)

Example workflow to deploy to Cloud Run (not executed):
```yaml
name: Deploy Training Call
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - id: auth
        uses: google-github-actions/auth@v1
        with:
          credentials_json: ${{ secrets.GCP_CREDENTIALS }}
      - name: Deploy to Cloud Run
        run: |
          gcloud run deploy talkhint \
            --source . \
            --region us-central1 \
            --allow-unauthenticated \
            --set-secrets PEERJS_MODE=PEERJS_MODE:latest,ICE_SERVERS_JSON=ICE_SERVERS_JSON:latest
```

## Verification

- Access `/training-call` endpoint on the deployed service.
- Check `/training-call/config` for correct configuration.
- Test WebRTC call by opening `/training-call?room=<room-id>` in two browsers.

## Environment Variables Reference

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PEERJS_MODE` | PeerJS mode ('local' or 'cloud') | 'local' | No |
| `PEERJS_PATH` | Path for PeerJS server | '/peerjs' | No |
| `ICE_SERVERS_JSON` | JSON array of ICE servers | Google STUN | No |
| `PORT` | Server port | 8080 | No |

## Troubleshooting

### Common Issues
1. **Module not found errors**: Ensure all dependencies are installed in `training-call/`.
2. **ICE connection failures**: Check STUN/TURN server configuration and network policies.
3. **PeerJS connection issues**: Verify `PEERJS_MODE` and path configuration.

### Logs and Debugging
```bash
# View Cloud Run logs
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=talkhint" --limit=10

# Check service status
gcloud run services describe talkhint --region us-central1
```
