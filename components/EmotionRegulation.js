class EmotionRegulation {
    constructor() {
        this.promptContainer = document.createElement('div');
        this.promptContainer.className = 'fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50 transition-all duration-500 ease-in-out';
        document.body.appendChild(this.promptContainer);
        
        this.prompts = {
            stressed: [
                { text: 'Take a deep breath in... and out...', duration: 5000 },
                { text: 'Try the 4-7-8 technique: Breathe in for 4, hold for 7, exhale for 8', duration: 10000 },
                { text: 'Would you like to take a short break?', duration: 5000 },
                { text: 'Try tensing and relaxing your muscles one group at a time', duration: 8000 }
            ],
            frustrated: [
                { text: 'Count to 10 slowly before responding', duration: 5000 },
                { text: 'Try writing down what\'s frustrating you', duration: 6000 },
                { text: 'Would it help to take a moment to step away?', duration: 5000 },
                { text: 'Try the 5-4-3-2-1 grounding technique: Name 5 things you can see, 4 you can touch...', duration: 10000 }
            ],
            anxious: [
                { text: 'Focus on your breath. In... and out...', duration: 5000 },
                { text: 'Try the 5-4-3-2-1 grounding technique', duration: 10000 },
                { text: 'This feeling will pass. You\'ve gotten through this before.', duration: 6000 },
                { text: 'Would you like to try a quick guided breathing exercise?', duration: 5000 }
            ],
            default: [
                { text: 'How are you feeling right now?', duration: 4000 },
                { text: 'Remember to take breaks when needed', duration: 4000 },
                { text: 'Would you like to try a quick mindfulness exercise?', duration: 5000 }
            ]
        };
        
        this.currentPrompt = null;
        this.promptTimeout = null;
        
        // Start monitoring emotions
        this.setupEmotionMonitoring();
    }
    
    setupEmotionMonitoring() {
        // Listen for emotion changes
        document.addEventListener('emotionChange', (e) => {
            this.handleEmotionChange(e.detail.emotion);
        });
        
        // Initial check in case we missed the first emotion
        if (window.emotionDetector) {
            const currentEmotion = window.emotionDetector.getCurrentEmotion();
            if (currentEmotion) {
                this.handleEmotionChange(currentEmotion);
            }
        }
    }
    
    handleEmotionChange(emotion) {
        // Clear any existing prompt
        this.clearPrompt();
        
        // Check if we should show a prompt for this emotion
        if (this.shouldShowPrompt(emotion)) {
            this.showAppropriatePrompt(emotion);
        }
    }
    
    shouldShowPrompt(emotion) {
        // Don't show if user has recently dismissed a prompt
        if (this.lastDismissed && (Date.now() - this.lastDismissed < 300000)) { // 5 minutes
            return false;
        }
        
        // Only show prompts for certain emotional states
        const promptEmotions = ['stressed', 'frustrated', 'anxious', 'angry', 'sad'];
        return promptEmotions.includes(emotion);
    }
    
    showAppropriatePrompt(emotion) {
        // Map similar emotions to prompt categories
        let promptType = 'default';
        if (['angry', 'frustrated'].includes(emotion)) {
            promptType = 'frustrated';
        } else if (['anxious', 'fearful'].includes(emotion)) {
            promptType = 'anxious';
        } else if (['stressed', 'sad'].includes(emotion)) {
            promptType = 'stressed';
        }
        
        // Get a random prompt for this emotion
        const prompts = this.prompts[promptType] || this.prompts.default;
        const prompt = prompts[Math.floor(Math.random() * prompts.length)];
        
        // Show the prompt
        this.showPrompt(prompt);
    }
    
    showPrompt(prompt) {
        // Clear any existing prompt
        this.clearPrompt();
        
        // Create prompt element
        this.currentPrompt = document.createElement('div');
        this.currentPrompt.className = 'bg-white rounded-lg shadow-lg p-4 flex items-center space-x-4 animate-fade-in-up';
        this.currentPrompt.innerHTML = `
            <div class="flex-1">
                <div class="text-sm font-medium text-gray-900">Mindful Moment</div>
                <div class="text-sm text-gray-600">${prompt.text}</div>
            </div>
            <div class="flex space-x-2">
                <button class="text-sm text-indigo-600 hover:text-indigo-800 focus:outline-none" id="dismiss-prompt">
                    Dismiss
                </button>
                <button class="text-sm bg-indigo-600 text-white px-3 py-1 rounded-md hover:bg-indigo-700 focus:outline-none" id="try-prompt">
                    Try it
                </button>
            </div>
        `;
        
        this.promptContainer.appendChild(this.currentPrompt);
        
        // Add event listeners
        this.currentPrompt.querySelector('#dismiss-prompt').addEventListener('click', () => {
            this.dismissPrompt(true);
        });
        
        this.currentPrompt.querySelector('#try-prompt').addEventListener('click', () => {
            this.dismissPrompt(false);
            // In a real app, this would start a guided exercise
            this.showToast('Starting exercise...');
        });
        
        // Auto-dismiss after duration
        this.promptTimeout = setTimeout(() => {
            this.dismissPrompt(false);
        }, prompt.duration);
    }
    
    dismissPrompt(userInitiated = false) {
        if (!this.currentPrompt) return;
        
        // Add fade out animation
        this.currentPrompt.classList.add('opacity-0', 'translate-y-2');
        
        // Remove from DOM after animation
        setTimeout(() => {
            if (this.currentPrompt && this.currentPrompt.parentNode) {
                this.currentPrompt.parentNode.removeChild(this.currentPrompt);
                this.currentPrompt = null;
            }
        }, 300);
        
        // Clear timeout
        if (this.promptTimeout) {
            clearTimeout(this.promptTimeout);
            this.promptTimeout = null;
        }
        
        // If user explicitly dismissed, remember this
        if (userInitiated) {
            this.lastDismissed = Date.now();
        }
    }
    
    clearPrompt() {
        if (this.currentPrompt) {
            this.dismissPrompt(false);
        }
    }
    
    showToast(message) {
        // Simple toast notification
        const toast = document.createElement('div');
        toast.className = 'fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-4 py-2 rounded-md text-sm opacity-0 transition-opacity duration-300';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        // Trigger reflow
        void toast.offsetWidth;
        
        // Fade in
        toast.classList.add('opacity-100');
        
        // Remove after delay
        setTimeout(() => {
            toast.classList.remove('opacity-100');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// Add some animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translate(-50%, 10px);
        }
        to {
            opacity: 1;
            transform: translate(-50%, 0);
        }
    }
    
    .animate-fade-in-up {
        animation: fadeInUp 0.3s ease-out forwards;
    }
`;
document.head.appendChild(style);

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.emotionRegulation = new EmotionRegulation();
});
