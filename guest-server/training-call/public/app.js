// Training Call - WebRTC Audio Call Application
const roomInput = document.getElementById('room');
const startBtn = document.getElementById('start-call');
const endBtn = document.getElementById('end-call');
const status = document.getElementById('status');
const inviteLink = document.getElementById('invite-link');
const remoteAudio = document.getElementById('remote-audio');

let peerConfig, peer, stream, mediaRecorder, socket;

// Загрузка конфигурации
fetch('/training-call/config')
  .then(res => res.json())
  .then(config => {
    peerConfig = config.peer;
    if (peerConfig.mode === 'cloud' && peerConfig.key) {
      peerConfig.key = peerConfig.key; // Use cloud key
    }
    status.textContent = `PeerJS mode: ${peerConfig.mode}`;
  })
  .catch(err => {
    console.error('Failed to load config:', err);
    status.textContent = 'Error loading config';
  });

startBtn.onclick = async () => {
  const room = roomInput.value || (await import('uuid')).v4();
  stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  peer = new Peer({ ...peerConfig, config: { iceServers: peerConfig.iceServers } });
       peer.on('open', () => {
       status.textContent = `Connected to room: ${room}`;
       inviteLink.value = `${window.location.href}?room=${room}`;
       startBtn.disabled = true;
       endBtn.disabled = false;
       peer.call(room, stream);

       // Initialize WebSocket for STT
       socket = new WebSocket(`ws://${window.location.hostname}:${window.location.port || 8080}/guest-transcriber`);
       socket.onopen = () => {
         status.textContent += ' | WebSocket connected';
         // Start MediaRecorder
         mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
         mediaRecorder.ondataavailable = (event) => {
           if (event.data.size > 0 && socket.readyState === WebSocket.OPEN) {
             socket.send(event.data);
           }
         };
         mediaRecorder.start(1000); // Send chunks every 1s
       };
       socket.onmessage = (event) => {
         console.log('WebSocket message:', event.data); // Log future STT responses
       };
       socket.onerror = (err) => {
         console.error('WebSocket error:', err);
         status.textContent = 'WebSocket error';
       };
     });
  peer.on('call', (call) => {
    call.answer(stream);
    call.on('stream', (remoteStream) => {
      remoteAudio.srcObject = remoteStream;
    });
  });
};

endBtn.onclick = () => {
  peer.destroy();
  stream.getTracks().forEach(track => track.stop());
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.close();
  }
  status.textContent = 'Disconnected';
  startBtn.disabled = false;
  endBtn.disabled = true;
};

function copyLink() {
  inviteLink.select();
  document.execCommand('copy');
  status.textContent = 'Invite link copied!';
}
