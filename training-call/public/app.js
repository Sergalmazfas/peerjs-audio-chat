// Training Call - WebRTC Audio Call Application
const roomInput = document.getElementById('room');
const startBtn = document.getElementById('start-call');
const endBtn = document.getElementById('end-call');
const status = document.getElementById('status');
const inviteLink = document.getElementById('invite-link');
const remoteAudio = document.getElementById('remote-audio');

let peerConfig, peer, stream;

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
  status.textContent = 'Disconnected';
  startBtn.disabled = false;
  endBtn.disabled = true;
};

function copyLink() {
  inviteLink.select();
  document.execCommand('copy');
  status.textContent = 'Invite link copied!';
}
