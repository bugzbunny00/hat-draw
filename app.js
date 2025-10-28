class LuckyDraw {
  constructor() {
    this.data = [];
    this.rolling = false;
    this.rollInterval = null;
    this.currentIndex = 0;
    this.speed = 80;
    this.minSpeed = 20;
    this.maxSpeed = 150;
    this.slowdownFactor = 0.95;
    
    this.elements = {
      numberDisplay: document.getElementById("numberDisplay"),
      winnerName: document.getElementById("winnerName"),
      toggleBtn: document.getElementById("toggleBtn"),
      confettiContainer: document.getElementById("confettiContainer")
    };
    
    this.init();
  }
  
  async init() {
    await this.loadData();
    this.setupEventListeners();
    this.createConfetti();
  }
  
  async loadData() {
    try {
      const response = await fetch("names.json");
      if (response.ok) {
        this.data = await response.json();
        if (this.data.length > 0) {
          this.elements.numberDisplay.textContent = this.data[0].phoneno.toString().padStart(7, '0');
        }
      } else {
        console.error("Error loading names.json");
        this.showError("Failed to load participant data");
      }
    } catch (err) {
      console.error("Error:", err);
      this.showError("Network error loading data");
    }
  }
  
  showError(message) {
    this.elements.winnerName.textContent = `❌ ${message}`;
    this.elements.winnerName.className = "text-2xl font-bold text-red-400 mb-8 text-center";
  }
  
  startRolling() {
    if (this.data.length === 0) {
      this.showError("No data loaded!");
      return;
    }
    
    this.rolling = true;
    this.speed = this.maxSpeed;
    this.elements.toggleBtn.textContent = "Stop";
    this.elements.toggleBtn.className = "draw-button text-white px-12 py-4 rounded-xl font-bold text-xl bg-gradient-to-r from-red-500 to-red-600";
    this.elements.winnerName.textContent = "";
    this.elements.winnerName.className = "text-3xl font-bold text-white mb-8 winner-text text-center";
    
    // Add rolling animation to number display
    this.elements.numberDisplay.style.animation = "number-glow 0.1s ease-in-out infinite alternate";
    
    this.rollInterval = setInterval(() => {
      this.currentIndex = (this.currentIndex + 1) % this.data.length;
      this.elements.numberDisplay.textContent = this.data[this.currentIndex].phoneno.toString().padStart(7, '0');
      
      // Gradually slow down for dramatic effect
      if (this.speed > this.minSpeed) {
        this.speed *= this.slowdownFactor;
        clearInterval(this.rollInterval);
        this.rollInterval = setInterval(() => {
          this.currentIndex = (this.currentIndex + 1) % this.data.length;
          this.elements.numberDisplay.textContent = this.data[this.currentIndex].phoneno.toString().padStart(7, '0');
        }, this.speed);
      }
    }, this.speed);
  }
  
  stopRolling() {
    this.rolling = false;
    clearInterval(this.rollInterval);
    this.elements.toggleBtn.textContent = "Draw";
    this.elements.toggleBtn.className = "draw-button text-white px-12 py-4 rounded-xl font-bold text-xl";
    
    // Remove rolling animation
    this.elements.numberDisplay.style.animation = "number-glow 0.5s ease-in-out";
    
    const winner = this.data[this.currentIndex];
    this.elements.winnerName.textContent = `🎉 Winner: ${winner.name}! 🎊`;
    this.elements.winnerName.className = "text-3xl font-bold text-white mb-8 winner-text text-center";
    
    // Trigger confetti explosion
    this.triggerConfetti();
    
    // Play celebration sound (if available)
    this.playCelebrationSound();
    
    // Reset speed for next round
    this.speed = this.maxSpeed;
  }
  
  toggleRolling() {
    if (this.rolling) {
      this.stopRolling();
    } else {
      this.startRolling();
    }
  }
  
  createConfetti() {
    // Create initial confetti pieces
    for (let i = 0; i < 50; i++) {
      this.addConfettiPiece();
    }
  }
  
  addConfettiPiece() {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.animationDelay = Math.random() * 3 + 's';
    confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
    
    // Random shapes
    const shapes = ['circle', 'square', 'triangle'];
    const shape = shapes[Math.floor(Math.random() * shapes.length)];
    
    if (shape === 'circle') {
      confetti.style.borderRadius = '50%';
    } else if (shape === 'triangle') {
      confetti.style.width = '0';
      confetti.style.height = '0';
      confetti.style.borderLeft = '5px solid transparent';
      confetti.style.borderRight = '5px solid transparent';
      confetti.style.borderBottom = '10px solid';
      confetti.style.background = 'transparent';
    }
    
    this.elements.confettiContainer.appendChild(confetti);
    
    // Remove confetti after animation
    setTimeout(() => {
      if (confetti.parentNode) {
        confetti.parentNode.removeChild(confetti);
      }
    }, 5000);
  }
  
  triggerConfetti() {
    // Create burst of confetti for winner celebration
    for (let i = 0; i < 100; i++) {
      setTimeout(() => {
        this.addConfettiPiece();
      }, i * 10);
    }
  }
  
  playCelebrationSound() {
    // Create a simple celebration sound using Web Audio API
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
      oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
      oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.log('Audio not supported or blocked');
    }
  }
  
  setupEventListeners() {
    // Button click
    this.elements.toggleBtn.addEventListener("click", () => {
      this.toggleRolling();
    });
    
    // Spacebar control
    document.addEventListener("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        this.toggleRolling();
      }
    });
    
    // Enter key as alternative
    document.addEventListener("keydown", (e) => {
      if (e.code === "Enter") {
        e.preventDefault();
        this.toggleRolling();
      }
    });
    
    // Prevent context menu on right click
    this.elements.numberDisplay.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });
  }
}

// Initialize the Lucky Draw when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new LuckyDraw();
});
