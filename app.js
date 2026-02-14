/**
 * FocusForge App Logic
 * 
 * 1. Time Manager (Core Engine)
 * 2. Session Controller (Start / Stop System)
 * 3. UI Updater (Screen Sync)
 * 4. Completion Detector (Finish Logic)
 * 5. Progress Tracker (Discipline System)
 * 6. Quote Manager (Hybrid Online-Offline System)
 */

class FocusForgeApp {
    constructor() {
        // Configuration Constants
        this.STORAGE_KEY_SETTINGS = 'focusforge_settings';
        this.STORAGE_KEY_QUOTES = 'focusforge_quotes';
        this.GROQ_API_KEY = 'YOUR_GROQ_API_KEY_HERE'; // TODO: User to replace this
        this.GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

        this.defaultSettings = {
            pomodoro: 25,
            short: 5,
            long: 15
        };

        this.defaultQuotes = [
            "The secret of getting ahead is getting started.",
            "Focus is the key to all success.",
            "Discipline is choosing what you want most over what you want now.",
            "Deep work is the superpower of the 21st century.",
            "Don't count the days, make the days count.",
            "Your future is created by what you do today, not tomorrow.",
            "Action is the foundational key to all success."
        ];

        // State variables
        this.time = 1500; // seconds
        this.isRunning = false;
        this.timerInterval = null;
        this.sessionsCompleted = 0;
        this.currentMode = 'pomodoro'; // 'pomodoro', 'short', 'long'

        this.init();
    }

    init() {
        this.registerServiceWorker();

        // Determine which page we are on based on specific elements
        if (document.getElementById('timer-display')) {
            this.initDashboard();
        } else if (document.getElementById('save-settings-btn')) {
            this.initSettings();
        }
    }

    /**
     * =========================================
     * SERVICE WORKER & OFFLINE CAPABILITY
     * =========================================
     */
    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('sw.js')
                    .then(registration => {
                        console.log('ServiceWorker registration successful with scope: ', registration.scope);
                    }, err => {
                        console.log('ServiceWorker registration failed: ', err);
                    });
            });
        }
    }

    /**
     * =========================================
     * DASHBOARD LOGIC
     * =========================================
     */
    initDashboard() {
        this.loadSettings();
        this.initQuoteSystem(); // Initialize Quote System

        // DOM Elements
        this.elTimerDisplay = document.getElementById('timer-display');
        this.elStartBtn = document.getElementById('start-btn');
        this.elResetBtn = document.getElementById('reset-btn');
        this.elStartIcon = document.getElementById('start-icon');
        this.elStartText = document.getElementById('start-text');
        this.elSessionCount = document.getElementById('session-count');
        this.elProgressBar = document.getElementById('progress-bar');

        this.modeBtns = {
            pomodoro: document.getElementById('mode-pomodoro'),
            short: document.getElementById('mode-short'),
            long: document.getElementById('mode-long')
        };

        // Initialize Display
        this.resetTimer(false); // don't auto-start

        // 2️⃣ Session Controller (Start / Stop System)
        this.elStartBtn.addEventListener('click', () => {
            if (this.isRunning) {
                this.pauseTimer();
            } else {
                this.startTimer();
            }
        });

        this.elResetBtn.addEventListener('click', () => {
            this.resetTimer(true);
        });

        // Mode Switching
        Object.keys(this.modeBtns).forEach(mode => {
            this.modeBtns[mode].addEventListener('click', () => {
                this.switchMode(mode);
            });
        });
    }

    loadSettings() {
        const settings = JSON.parse(localStorage.getItem(this.STORAGE_KEY_SETTINGS)) || this.defaultSettings;
        this.settings = settings;
    }

    getDurationForMode(mode) {
        return (this.settings[mode] || 25) * 60;
    }

    switchMode(mode) {
        this.currentMode = mode;

        // Update UI Tabs
        Object.values(this.modeBtns).forEach(btn => {
            btn.classList.remove('text-charcoal', 'border-charcoal'); // Active styles
            btn.classList.add('text-gray-400', 'border-transparent');
        });
        this.modeBtns[mode].classList.remove('text-gray-400', 'border-transparent');
        this.modeBtns[mode].classList.add('text-charcoal', 'border-charcoal');

        this.resetTimer(true);
    }

    // 1️⃣ Time Manager (Core Engine)
    startTimer() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.updateStartButtonState();

        this.timerInterval = setInterval(() => {
            if (this.time > 0) {
                this.time--;
                this.updateUI();
            } else {
                this.handleCompletion();
            }
        }, 1000);
    }

    pauseTimer() {
        if (!this.isRunning) return;

        this.isRunning = false;
        clearInterval(this.timerInterval);
        this.updateStartButtonState();
    }

    resetTimer(stop) {
        if (stop) {
            this.pauseTimer();
        }

        this.time = this.getDurationForMode(this.currentMode);
        this.updateUI();
        // Reset process state if needed, but not sessions completed
    }

    // 3️⃣ UI Updater (Screen Sync)
    updateUI() {
        const minutes = Math.floor(this.time / 60);
        const seconds = this.time % 60;

        // Always 2 digits
        const displayTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        if (this.elTimerDisplay) {
            this.elTimerDisplay.textContent = displayTime;
            document.title = `${displayTime} | FocusForge`;
        }

        // Update Progress Bar (Visual flair)
        if (this.elProgressBar) {
            const totalTime = this.getDurationForMode(this.currentMode);
            const progress = ((totalTime - this.time) / totalTime) * 100;
            this.elProgressBar.style.width = `${progress}%`;
        }
    }

    updateStartButtonState() {
        if (this.isRunning) {
            this.elStartIcon.textContent = 'pause';
            this.elStartText.textContent = 'Pause';
            this.elStartBtn.classList.replace('bg-primary', 'bg-gray-800'); // Visual feedback
        } else {
            this.elStartIcon.textContent = 'play_arrow';
            this.elStartText.textContent = 'Start';
            this.elStartBtn.classList.replace('bg-gray-800', 'bg-primary');
        }
    }

    // 4️⃣ Completion Detector (Finish Logic)
    handleCompletion() {
        this.pauseTimer(); // Stop the interval

        // 5️⃣ Progress Tracker
        if (this.currentMode === 'pomodoro') {
            this.sessionsCompleted++;
            if (this.elSessionCount) {
                this.elSessionCount.textContent = this.sessionsCompleted;
            }
        }

        // Audio Notification (Optional but standard)
        try {
            const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
            audio.play();
        } catch (e) {
            console.log("Audio play failed");
        }

        alert("Session Complete!");

        // Reset time
        this.resetTimer(true);
    }

    /**
     * =========================================
     * QUOTE SYSTEM (Hybrid Online-Offline)
     * =========================================
     */
    async initQuoteSystem() {
        this.elQuote = document.getElementById('motivational-quote');
        if (!this.elQuote) return;

        // Load saved quotes or init with defaults
        let savedQuotes = localStorage.getItem(this.STORAGE_KEY_QUOTES);
        this.quotes = savedQuotes ? JSON.parse(savedQuotes) : [...this.defaultQuotes];

        // Decide source
        if (navigator.onLine && this.GROQ_API_KEY !== 'YOUR_GROQ_API_KEY_HERE') {
            try {
                const newQuote = await this.fetchFromGroq();
                if (newQuote) {
                    this.showQuote(newQuote);
                    this.saveQuote(newQuote);
                } else {
                    this.showRandomOfflineQuote();
                }
            } catch (error) {
                console.warn('Groq fetch failed, using offline quote', error);
                this.showRandomOfflineQuote();
            }
        } else {
            console.log("Offline mode or no API Key: Using cached quotes");
            this.showRandomOfflineQuote();
        }
    }

    showQuote(text) {
        if (this.elQuote) {
            // Add quotes if missing
            const display = text.startsWith('"') ? text : `"${text}"`;
            this.elQuote.textContent = display;
        }
    }

    showRandomOfflineQuote() {
        if (this.quotes.length === 0) {
            this.showQuote("Discipline beats talent.");
            return;
        }
        const randomIndex = Math.floor(Math.random() * this.quotes.length);
        this.showQuote(this.quotes[randomIndex]);
    }

    saveQuote(quote) {
        // Avoid duplicates
        if (!this.quotes.includes(quote)) {
            this.quotes.push(quote);

            // Keep only last 50
            if (this.quotes.length > 50) {
                this.quotes.shift();
            }

            localStorage.setItem(this.STORAGE_KEY_QUOTES, JSON.stringify(this.quotes));
        }
    }

    async fetchFromGroq() {
        try {
            const response = await fetch(this.GROQ_API_URL, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${this.GROQ_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    messages: [
                        {
                            role: "user",
                            content: "Give me a short, powerful motivational quote for deep work. Max 15 words. No attribution needed, just the text."
                        }
                    ],
                    model: "llama3-8b-8192"
                })
            });

            if (!response.ok) throw new Error('API request failed');

            const data = await response.json();
            return data.choices[0]?.message?.content?.trim();
        } catch (error) {
            console.error("Groq API Error:", error);
            return null;
        }
    }

    /**
     * =========================================
     * SETTINGS LOGIC
     * =========================================
     */
    initSettings() {
        this.loadSettings();

        this.elInputFocus = document.getElementById('focus-time');
        this.elInputShort = document.getElementById('short-break');
        this.elInputLong = document.getElementById('long-break');

        // Populate inputs
        if (this.elInputFocus) this.elInputFocus.value = this.settings.pomodoro;
        if (this.elInputShort) this.elInputShort.value = this.settings.short;
        if (this.elInputLong) this.elInputLong.value = this.settings.long;

        document.getElementById('save-settings-btn').addEventListener('click', () => {
            this.saveSettings();
        });
    }

    saveSettings() {
        const newSettings = {
            pomodoro: parseInt(this.elInputFocus.value) || 25,
            short: parseInt(this.elInputShort.value) || 5,
            long: parseInt(this.elInputLong.value) || 15
        };

        localStorage.setItem(this.STORAGE_KEY_SETTINGS, JSON.stringify(newSettings));

        // Visual feedback or redirect
        const btn = document.getElementById('save-settings-btn');
        const originalText = btn.textContent;
        btn.textContent = "Saved!";

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 500);
    }
}

// Initialize the App
document.addEventListener('DOMContentLoaded', () => {
    new FocusForgeApp();
});
