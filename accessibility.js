class AccessibilityManager {
    constructor() {
        // DOM Elements
        this.panel = document.getElementById('accessibility-panel');
        this.toggleButton = document.getElementById('accessibility-toggle');
        this.closeButton = document.getElementById('close-accessibility');
        
        // Settings
        this.settings = {
            emojiTranslation: false,
            emotionDisplay: 'emoji', // 'emoji', 'text', or 'both'
            calmMode: false,
            textSize: 1, // 0: small, 1: medium (default), 2: large
            highContrast: false
        };

        // Initialize
        this.loadSettings();
        this.setupEventListeners();
        this.applySettings();
    }

    setupEventListeners() {
        // Toggle panel
        this.toggleButton?.addEventListener('click', () => this.togglePanel());
        this.closeButton?.addEventListener('click', () => this.togglePanel(false));

        // Emoji translation toggle
        const emojiToggle = document.getElementById('emoji-translate-toggle');
        emojiToggle?.addEventListener('change', (e) => {
            this.settings.emojiTranslation = e.target.checked;
            this.saveSettings();
            this.applyEmojiTranslation();
        });

        // Emotion display options
        document.querySelectorAll('input[name="emotion-visualization"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.settings.emotionDisplay = e.target.id.replace('emotion-', '');
                this.saveSettings();
                this.updateEmotionDisplay();
            });
        });

        // Calm mode toggle
        const calmModeToggle = document.getElementById('calm-mode-toggle');
        calmModeToggle?.addEventListener('change', (e) => {
            this.settings.calmMode = e.target.checked;
            this.saveSettings();
            this.applyCalmMode();
        });

        // Text size controls
        document.getElementById('increase-text')?.addEventListener('click', () => this.adjustTextSize(1));
        document.getElementById('decrease-text')?.addEventListener('click', () => this.adjustTextSize(-1));

        // High contrast toggle
        const highContrastToggle = document.getElementById('high-contrast-toggle');
        highContrastToggle?.addEventListener('change', (e) => {
            this.settings.highContrast = e.target.checked;
            this.saveSettings();
            this.applyHighContrast();
        });

        // Reset settings
        document.getElementById('reset-settings')?.addEventListener('click', () => this.resetSettings());
    }

    togglePanel(show = null) {
        if (show === null) {
            show = this.panel.classList.contains('translate-x-full');
        }
        
        if (show) {
            this.panel.classList.remove('translate-x-full');
            this.toggleButton.setAttribute('aria-expanded', 'true');
            // Move focus to the close button when opening
            setTimeout(() => this.closeButton.focus(), 100);
        } else {
            this.panel.classList.add('translate-x-full');
            this.toggleButton.setAttribute('aria-expanded', 'false');
            // Move focus back to the toggle button when closing
            this.toggleButton.focus();
        }
    }

    loadSettings() {
        const savedSettings = localStorage.getItem('accessibilitySettings');
        if (savedSettings) {
            try {
                this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
                // Update UI to reflect loaded settings
                this.updateUIFromSettings();
            } catch (e) {
                console.error('Failed to load accessibility settings', e);
            }
        }
    }

    saveSettings() {
        localStorage.setItem('accessibilitySettings', JSON.stringify(this.settings));
    }

    updateUIFromSettings() {
        // Set toggle states
        document.getElementById('emoji-translate-toggle').checked = this.settings.emojiTranslation;
        document.getElementById('calm-mode-toggle').checked = this.settings.calmMode;
        document.getElementById('high-contrast-toggle').checked = this.settings.highContrast;
        
        // Set emotion display radio
        const emotionRadio = document.getElementById(`emotion-${this.settings.emotionDisplay}`);
        if (emotionRadio) emotionRadio.checked = true;
        
        // Update text size display
        this.updateTextSizeDisplay();
    }

    applySettings() {
        this.applyEmojiTranslation();
        this.updateEmotionDisplay();
        this.applyCalmMode();
        this.applyTextSize();
        this.applyHighContrast();
    }

    applyEmojiTranslation() {
        // This would be implemented to convert emojis to text for screen readers
        if (this.settings.emojiTranslation) {
            document.documentElement.setAttribute('data-emoji-translation', 'true');
            this.convertEmojisToText();
        } else {
            document.documentElement.removeAttribute('data-emoji-translation');
            this.restoreEmojis();
        }
    }

    convertEmojisToText() {
        // Store original emojis before converting
        const emojiElements = document.querySelectorAll('[data-original-emoji]');
        emojiElements.forEach(el => {
            el.setAttribute('data-original-emoji', el.textContent);
            el.textContent = this.getEmojiDescription(el.textContent);
        });
    }

    restoreEmojis() {
        const emojiElements = document.querySelectorAll('[data-original-emoji]');
        emojiElements.forEach(el => {
            const original = el.getAttribute('data-original-emoji');
            if (original) {
                el.textContent = original;
                el.removeAttribute('data-original-emoji');
            }
        });
    }

    getEmojiDescription(emoji) {
        const emojiMap = {
            '😊': '[smiling face]',
            '😢': '[crying face]',
            '😠': '[angry face]',
            '😐': '[neutral face]',
            '😲': '[surprised face]',
            '❤️': '[red heart]',
            '👍': '[thumbs up]',
            '👎': '[thumbs down]',
            '🙏': '[folded hands]'
            // Add more emoji mappings as needed
        };
        return emojiMap[emoji] || emoji;
    }

    updateEmotionDisplay() {
        document.documentElement.setAttribute('data-emotion-display', this.settings.emotionDisplay);
        // This would be connected to the emotion display logic in the main app
        if (window.updateEmotionDisplay) {
            window.updateEmotionDisplay(this.settings.emotionDisplay);
        }
    }

    applyCalmMode() {
        if (this.settings.calmMode) {
            document.documentElement.classList.add('calm-mode');
            // Reduce motion
            if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
                document.documentElement.style.scrollBehavior = 'auto';
            }
        } else {
            document.documentElement.classList.remove('calm-mode');
            document.documentElement.style.scrollBehavior = '';
        }
    }

    adjustTextSize(delta) {
        this.settings.textSize = Math.max(0, Math.min(2, this.settings.textSize + delta));
        this.saveSettings();
        this.applyTextSize();
    }

    applyTextSize() {
        const sizes = ['text-sm', 'text-base', 'text-lg'];
        document.documentElement.classList.remove('text-sm', 'text-base', 'text-lg');
        document.documentElement.classList.add(sizes[this.settings.textSize]);
        this.updateTextSizeDisplay();
    }

    updateTextSizeDisplay() {
        const sizeNames = ['Small', 'Medium', 'Large'];
        const display = document.getElementById('text-size-display');
        if (display) {
            display.textContent = sizeNames[this.settings.textSize];
        }
    }

    applyHighContrast() {
        if (this.settings.highContrast) {
            document.documentElement.classList.add('high-contrast');
            // Add high contrast styles
            const style = document.createElement('style');
            style.id = 'high-contrast-styles';
            style.textContent = `
                .high-contrast {
                    --text-primary: #ffffff;
                    --text-secondary: #e2e8f0;
                    --bg-gradient-start: #000000;
                    --bg-gradient-end: #1a202c;
                }
                .high-contrast .glass-card {
                    background: rgba(0, 0, 0, 0.9) !important;
                    border: 2px solid #ffffff !important;
                }
                .high-contrast button, 
                .high-contrast a {
                    border: 1px solid #ffffff !important;
                }
            `;
            document.head.appendChild(style);
        } else {
            document.documentElement.classList.remove('high-contrast');
            const style = document.getElementById('high-contrast-styles');
            if (style) style.remove();
        }
    }

    resetSettings() {
        if (confirm('Are you sure you want to reset all accessibility settings to their defaults?')) {
            localStorage.removeItem('accessibilitySettings');
            this.settings = {
                emojiTranslation: false,
                emotionDisplay: 'emoji',
                calmMode: false,
                textSize: 1,
                highContrast: false
            };
            this.applySettings();
            this.updateUIFromSettings();
            
            // Show confirmation
            const confirmation = document.createElement('div');
            confirmation.className = 'fixed bottom-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg';
            confirmation.textContent = 'Accessibility settings have been reset to defaults';
            document.body.appendChild(confirmation);
            setTimeout(() => {
                confirmation.remove();
            }, 3000);
        }
    }
}

// Initialize the accessibility manager when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.accessibilityManager = new AccessibilityManager();
});
