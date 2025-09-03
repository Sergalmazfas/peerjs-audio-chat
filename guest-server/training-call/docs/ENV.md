# Environment Variables for Training Call

## PeerJS Configuration

- `PEERJS_MODE`: PeerJS mode ('local' or 'cloud'). Default: 'local'.
- `PEERJS_PATH`: Path for PeerJS server. Default: '/peerjs'.

## ICE Servers

- `ICE_SERVERS_JSON`: JSON array of ICE servers. Example: `[{"urls":"stun:stun.l.google.com:19302"}]`. Default: Google STUN.

## Server Configuration

- `PORT`: Server port. Default: 8080.

## Examples

### Local Development
```bash
export PEERJS_MODE=local
export PEERJS_PATH=/peerjs
export ICE_SERVERS_JSON='[{"urls":"stun:stun.l.google.com:19302"}]'
export PORT=8080
```

### Cloud Deployment
```bash
export PEERJS_MODE=cloud
export PEERJS_PATH=/peerjs
export ICE_SERVERS_JSON='[{"urls":"stun:stun.l.google.com:19302"},{"urls":"turn:your-turn-server.com:3478","username":"user","credential":"pass"}]'
export PORT=8080
```

## ICE Server Options

### STUN Servers (Free)
- Google: `stun:stun.l.google.com:19302`
- OpenRelay: `stun:stun.openrelay.metered.ca:80`

### TURN Servers (Paid/Private)
- Twilio: `turn:global.turn.twilio.com:3478`
- Custom: `turn:your-server.com:3478`
