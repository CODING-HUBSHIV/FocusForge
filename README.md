# FocusForge ⏳

**FocusForge** is a minimalist, high-performance, offline-first **Deep Work Timer** designed to enhance your productivity. Built with a focus on speed, reliability, and discipline, it combines the Pomodoro technique with an AI-powered motivation system to keep you in the zone.

![Project Status](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## 🚀 Features

-   **True Offline Capability**: Works without an internet connection. No "loading" spinners, ever.
-   **Deep Work Timer**: Customizable timer intervals (Pomodoro, Short Break, Long Break).
-   **Hybrid AI Motivation**: 
    -   **Online**: Fetches fresh, powerful quotes using the Groq API (Llama 3 Model).
    -   **Offline**: Falls back to a resilient local database of curated quotes.
-   **Distraction-Free UI**: A clean, "Glassmorphism" inspired interface that fades into the background.
-   **Zero Bloat**: No tracking, no ads, no heavy frameworks. <10KB core logic.
-   **PWA-Ready**: Installable as an app on your device (via Service Workers).

## 🛠 Tech Stack

-   **Frontend**: HTML5, Vanilla JavaScript (ES6+)
-   **Styling**: Vanilla CSS (Highly optimized, CSS Variables, System Fonts)
-   **Offline Core**: Service Workers (Cache API, Offline Fallback)
-   **AI Integration**: Groq API (Optional)

## 📂 Project Structure

```bash
/
├── index.html       # Main Timer Dashboard (Offline Ready)
├── settings.html    # Timer Configuration Page
├── offline.html     # Fallback page for non-cached errors
├── styles.css       # Optimized, high-performance CSS
├── app.js           # Core Logic (Timer Engine, State Management, AI Fetch)
├── sw.js            # Service Worker (The "Brain" of Offline Mode)
└── README.md        # Documentation
```

## ⚡ Quick Start

### Running Locally

1.  Clone the repository:
    ```bash
    git clone https://github.com/yourusername/focusforge.git
    ```
2.  Open the folder in VS Code or your preferred editor.
3.  Serve the files using a local server (e.g., Live Server extension):
    -   Right-click `index.html` -> "Open with Live Server".
4.  **Important**: Service Workers require `localhost` or `HTTPS` to function. Opening the file directly (`file://`) will not enable offline mode.

### Enabling AI Quotes (Optional)

1.  Get a free API Key from [Groq Cloud](https://console.groq.com/).
2.  Open `app.js`.
3.  Find the line:
    ```javascript
    this.GROQ_API_KEY = 'YOUR_GROQ_API_KEY_HERE';
    ```
4.  Replace with your actual key.

## 📱 How to Verify Offline Mode

1.  Open the app in your browser (Chrome/Edge recommended).
2.  Let it load once (this saves the files to your device).
3.  **Turn off your Wi-Fi/Internet.**
4.  Refresh the page. The app will load instantly and function perfectly.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

*Built with focus by [Your Name].*
