// TalkHint - Phone Call Transcription Application
class TalkHint {
  constructor() {
    this.currentMode = 'phone'; // 'phone' или 'training'
    this.isTrainingCallActive = false;
    this.peer = null;
    this.myStream = null;
    this.peers = {};
    
    this.init();
  }

  init() {
    this.bindEvents();
    this.checkUrlMode();
    this.generateSampleHints();
  }

  bindEvents() {
    // Кнопка тренировочного звонка
    document.getElementById('trainingCallBtn').addEventListener('click', () => {
      this.toggleTrainingMode();
    });

    // Кнопка звонка
    document.getElementById('callBtn').addEventListener('click', () => {
      this.makePhoneCall();
    });

    // Кнопки тренировочного звонка
    document.getElementById('startTrainingCall').addEventListener('click', () => {
      this.startTrainingCall();
    });

    document.getElementById('joinTrainingCall').addEventListener('click', () => {
      this.joinTrainingCall();
    });

    // Обработка Enter в поле номера телефона
    document.getElementById('phoneNumber').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.makePhoneCall();
      }
    });
  }

  checkUrlMode() {
    const urlParams = new URLSearchParams(window.location.search);
    const mode = urlParams.get('mode');
    
    if (mode === 'training') {
      this.switchToTrainingMode();
    }
  }

  toggleTrainingMode() {
    if (this.currentMode === 'phone') {
      this.switchToTrainingMode();
      // Обновляем URL
      const newUrl = window.location.pathname + '?mode=training';
      window.history.pushState({ mode: 'training' }, '', newUrl);
    } else {
      this.switchToPhoneMode();
      // Обновляем URL
      const newUrl = window.location.pathname;
      window.history.pushState({ mode: 'phone' }, '', newUrl);
    }
  }

  switchToTrainingMode() {
    this.currentMode = 'training';
    document.getElementById('trainingCallSection').style.display = 'block';
    document.getElementById('trainingCallBtn').textContent = 'Обычный';
    document.getElementById('trainingCallBtn').style.background = 'linear-gradient(135deg, #4CAF50, #45a049)';
    
    // Скрываем основную секцию
    document.querySelector('.main-content').style.display = 'none';
    document.querySelector('.phone-input-section').style.display = 'none';
  }

  switchToPhoneMode() {
    this.currentMode = 'phone';
    document.getElementById('trainingCallSection').style.display = 'none';
    document.getElementById('trainingCallBtn').textContent = 'Тренировка';
    document.getElementById('trainingCallBtn').style.background = 'linear-gradient(135deg, #ff6b6b, #ee5a24)';
    
    // Показываем основную секцию
    document.querySelector('.main-content').style.display = 'grid';
    document.querySelector('.phone-input-section').style.display = 'block';
  }

  makePhoneCall() {
    const phoneNumber = document.getElementById('phoneNumber').value.trim();
    
    if (!phoneNumber) {
      this.showNotification('Введите номер телефона', 'error');
      return;
    }

    // Здесь будет логика звонка через Twilio
    this.showNotification(`Звоню на номер ${phoneNumber}...`, 'info');
    
    // Симуляция звонка для демонстрации
    setTimeout(() => {
      this.simulatePhoneCall(phoneNumber);
    }, 2000);
  }

  simulatePhoneCall(phoneNumber) {
    // Симуляция входящего звонка
    this.showNotification('Звонок подключен!', 'success');
    
    // Добавляем сообщения для демонстрации
    setTimeout(() => {
      this.addMessage('gst', 'Привет! Как дела?', 'Гость');
    }, 1000);
    
    setTimeout(() => {
      this.addMessage('hon', 'Привет! Все хорошо, спасибо. А у тебя?', 'Вы');
    }, 3000);
    
    setTimeout(() => {
      this.addMessage('gst', 'Тоже хорошо. Хотел бы узнать больше о ваших услугах.', 'Гость');
    }, 5000);
    
    // Генерируем подсказки
    setTimeout(() => {
      this.generateHints();
    }, 7000);
  }

  startTrainingCall() {
    if (this.isTrainingCallActive) {
      this.showNotification('Тренировочный звонок уже активен', 'warning');
      return;
    }

    this.showTrainingStatus('Инициализация тренировочного звонка...');
    
    // Здесь будет инициализация PeerJS
    this.initPeerJS();
    
    setTimeout(() => {
      this.isTrainingCallActive = true;
      this.showTrainingStatus('Тренировочный звонок активен. Ожидание подключения...');
      this.addTrainingMessage('Система', 'Тренировочный звонок начат. Ожидайте подключения собеседника.');
    }, 1500);
  }

  joinTrainingCall() {
    if (this.isTrainingCallActive) {
      this.showNotification('Вы уже в тренировочном звонке', 'warning');
      return;
    }

    this.showTrainingStatus('Подключение к тренировочному звонку...');
    
    // Здесь будет логика подключения к существующему звонку
    setTimeout(() => {
      this.isTrainingCallActive = true;
      this.showTrainingStatus('Подключено к тренировочному звонку');
      this.addTrainingMessage('Система', 'Вы подключились к тренировочному звонку.');
    }, 1500);
  }

  initPeerJS() {
    // Инициализация PeerJS для WebRTC
    // В реальном приложении здесь будет API ключ
    try {
      // this.peer = new Peer({ key: 'YOUR_PEERJS_API_KEY' });
      this.showTrainingStatus('PeerJS инициализирован');
    } catch (error) {
      this.showTrainingStatus('Ошибка инициализации PeerJS: ' + error.message);
    }
  }

  addMessage(type, text, speaker) {
    const messagesContainer = type === 'hon' ? 
      document.getElementById('honMessages') : 
      document.getElementById('gstMessages');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `
      <strong>${speaker}:</strong> ${text}
    `;
    
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  addTrainingMessage(speaker, text) {
    const trainingMessages = document.getElementById('trainingMessages');
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message training';
    messageDiv.innerHTML = `
      <strong>${speaker}:</strong> ${text}
    `;
    
    trainingMessages.appendChild(messageDiv);
    trainingMessages.scrollTop = trainingMessages.scrollHeight;
  }

  showTrainingStatus(status) {
    const statusElement = document.getElementById('trainingStatus');
    statusElement.textContent = status;
  }

  generateSampleHints() {
    const hintsContainer = document.getElementById('hintsContainer');
    
    const sampleHints = [
      {
        english: "Could you explain that in more detail?",
        russian: "Не могли бы вы объяснить это более подробно?"
      },
      {
        english: "I understand your concern. Let me check that for you.",
        russian: "Я понимаю вашу озабоченность. Позвольте мне проверить это для вас."
      },
      {
        english: "Thank you for your patience. I'll resolve this issue shortly.",
        russian: "Спасибо за ваше терпение. Я скоро решу эту проблему."
      }
    ];

    sampleHints.forEach(hint => {
      this.createHintCard(hint.english, hint.russian);
    });
  }

  generateHints() {
    // Здесь будет генерация подсказок через GPT
    const hintsContainer = document.getElementById('hintsContainer');
    hintsContainer.innerHTML = ''; // Очищаем старые подсказки
    
    const newHints = [
      {
        english: "I understand your interest. Let me explain our services in detail.",
        russian: "Я понимаю ваш интерес. Позвольте мне подробно объяснить наши услуги."
      },
      {
        english: "We offer competitive pricing and excellent quality.",
        russian: "Мы предлагаем конкурентоспособные цены и отличное качество."
      },
      {
        english: "Would you like to schedule a consultation?",
        russian: "Хотели бы вы запланировать консультацию?"
      }
    ];

    newHints.forEach(hint => {
      this.createHintCard(hint.english, hint.russian);
    });
  }

  createHintCard(english, russian) {
    const hintsContainer = document.getElementById('hintsContainer');
    
    const hintCard = document.createElement('div');
    hintCard.className = 'hint-card';
    hintCard.innerHTML = `
      <div class="hint-english">${english}</div>
      <div class="hint-russian">${russian}</div>
      <div class="hint-controls">
        <button class="play-btn" onclick="talkHint.playHint('${english}')">
          <i>🔊</i> Озвучить
        </button>
        <span class="hint-time">${new Date().toLocaleTimeString()}</span>
      </div>
    `;
    
    hintsContainer.appendChild(hintCard);
  }

  playHint(text) {
    // Здесь будет интеграция с ElevenLabs для озвучивания
    this.showNotification(`Озвучиваю: "${text}"`, 'info');
    
    // Симуляция озвучивания
    setTimeout(() => {
      this.showNotification('Подсказка озвучена!', 'success');
    }, 2000);
  }

  showNotification(message, type = 'info') {
    // Создаем уведомление
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Добавляем стили
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 15px 20px;
      border-radius: 8px;
      color: white;
      font-weight: 600;
      z-index: 1000;
      animation: slideIn 0.3s ease-out;
      max-width: 300px;
    `;
    
    // Цвета для разных типов уведомлений
    const colors = {
      info: '#667eea',
      success: '#4CAF50',
      warning: '#ff9800',
      error: '#f44336'
    };
    
    notification.style.background = colors[type] || colors.info;
    
    document.body.appendChild(notification);
    
    // Удаляем через 3 секунды
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }
}

// Инициализация приложения
let talkHint;

document.addEventListener('DOMContentLoaded', () => {
  talkHint = new TalkHint();
});

// Добавляем CSS анимацию для уведомлений
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;
document.head.appendChild(style);
