// Training Call - WebRTC Audio Call Application
const roomInput = document.getElementById('room');
const startBtn = document.getElementById('start-call');
const endBtn = document.getElementById('end-call');
const status = document.getElementById('status');
const inviteLink = document.getElementById('invite-link');
const remoteAudio = document.getElementById('remote-audio');

const peerConfig = {
  host: window.location.hostname,
  port: window.location.port || 8080,
  path: '/peerjs',
  secure: window.location.protocol === 'https:'
};

let peer, stream;

// Генерация UUID для комнаты
async function generateRoomId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback для старых браузеров
  return 'room-' + Math.random().toString(36).substr(2, 9);
}

// Обработчик кнопки Start
startBtn.onclick = async () => {
  try {
    // Получаем аудиопоток
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    status.textContent = 'Got audio stream, connecting...';
    
    // Генерируем или используем ID комнаты
    const room = roomInput.value || await generateRoomId();
    roomInput.value = room;
    
    // Создаем PeerJS соединение
    peer = new Peer(room, peerConfig);
    
    peer.on('open', (id) => {
      status.textContent = `Connected to room: ${id}`;
      inviteLink.value = `${window.location.origin}/training-call?room=${id}`;
      startBtn.disabled = true;
      endBtn.disabled = false;
      
      // Инициируем звонок
      peer.call(room, stream);
    });
    
    peer.on('call', (call) => {
      status.textContent = 'Incoming call, answering...';
      call.answer(stream);
      
      call.on('stream', (remoteStream) => {
        remoteAudio.srcObject = remoteStream;
        status.textContent = 'Call connected!';
      });
      
      call.on('close', () => {
        status.textContent = 'Call ended';
      });
    });
    
    peer.on('error', (err) => {
      console.error('PeerJS error:', err);
      status.textContent = `Error: ${err.type}`;
    });
    
  } catch (error) {
    console.error('Error starting call:', error);
    status.textContent = `Error: ${error.message}`;
  }
};

// Обработчик кнопки End
endBtn.onclick = () => {
  if (peer) {
    peer.destroy();
    peer = null;
  }
  
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    stream = null;
  }
  
  status.textContent = 'Disconnected';
  startBtn.disabled = false;
  endBtn.disabled = true;
  inviteLink.value = '';
};

// Копирование ссылки
function copyLink() {
  inviteLink.select();
  document.execCommand('copy');
  status.textContent = 'Invite link copied!';
  
  // Сброс статуса через 2 секунды
  setTimeout(() => {
    if (status.textContent === 'Invite link copied!') {
      status.textContent = 'Waiting...';
    }
  }, 2000);
}

// Проверяем, есть ли room в URL параметрах
window.addEventListener('load', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const room = urlParams.get('room');
  if (room) {
    roomInput.value = room;
    status.textContent = 'Room ID loaded from URL';
  }
});
