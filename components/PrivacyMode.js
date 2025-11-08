class PrivacyMode {
    constructor() {
        this.settings = {
            safeMode: false,
            dataCollection: true,
            saveChatHistory: true,
            emotionTracking: true,
            analytics: true
        };
        
        // Load saved settings
        this.loadSettings();
        
        // Initialize the UI
        this.initializeUI();
    }
    
    loadSettings() {
        try {
            const savedSettings = localStorage.getItem('privacySettings');
            if (savedSettings) {
                this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
            }
        } catch (e) {
            console.error('Error loading privacy settings:', e);
        }
        
        // Apply settings
        this.applySettings();
    }
    
    saveSettings() {
        try {
            localStorage.setItem('privacySettings', JSON.stringify(this.settings));
            this.applySettings();
            this.showToast('Privacy settings saved');
        } catch (e) {
            console.error('Error saving privacy settings:', e);
        }
    }
    
    applySettings() {
        // Apply safe mode settings
        if (this.settings.safeMode) {
            // Disable all data collection
            this.settings.dataCollection = false;
            this.settings.emotionTracking = false;
            this.settings.analytics = false;
            
            // Notify other components
            this.notifyComponents();
        }
        
        // Update UI to reflect current settings
        this.updateUI();
    }
    
    notifyComponents() {
        // Notify other components about privacy settings change
        const event = new CustomEvent('privacySettingsChanged', {
            detail: { settings: this.settings }
        });
        document.dispatchEvent(event);
    }
    
    initializeUI() {
        // Create settings button in the header if it doesn't exist
        let settingsBtn = document.getElementById('privacy-settings-btn');
        if (!settingsBtn) {
            const header = document.querySelector('header');
            if (header) {
                settingsBtn = document.createElement('button');
                settingsBtn.id = 'privacy-settings-btn';
                settingsBtn.className = 'flex items-center space-x-2 text-gray-600 hover:text-indigo-600 transition-colors';
                settingsBtn.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
                    </svg>
                    <span>Privacy</span>
                `;
                settingsBtn.addEventListener('click', () => this.showSettingsModal());
                
                const headerActions = header.querySelector('.header-actions') || header;
                headerActions.appendChild(settingsBtn);
            }
        }
    }
    
    showSettingsModal() {
        // Remove existing modal if any
        const existingModal = document.getElementById('privacy-settings-modal');
        if (existingModal) {
            existingModal.remove();
        }
        
        // Create modal
        const modal = document.createElement('div');
        modal.id = 'privacy-settings-modal';
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4';
        modal.innerHTML = `
            <div class="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                <div class="p-4 border-b flex justify-between items-center">
                    <h3 class="text-lg font-medium">Privacy & Data Settings</h3>
                    <button id="close-privacy-modal" class="text-gray-500 hover:text-gray-700">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                <div class="p-6 space-y-6">
                    <div class="space-y-4">
                        <div class="flex items-center justify-between">
                            <div>
                                <h4 class="font-medium">Safe Mode</h4>
                                <p class="text-sm text-gray-500">Disable all data collection and use local processing only</p>
                            </div>
                            <label class="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" id="safe-mode-toggle" class="sr-only peer" ${this.settings.safeMode ? 'checked' : ''}>
                                <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                            </label>
                        </div>
                        
                        <div class="border-t border-gray-200 pt-4 space-y-4">
                            <h4 class="font-medium text-gray-900">Data Collection</h4>
                            
                            <div class="flex items-center justify-between">
                                <div>
                                    <h5 class="text-sm font-medium">Save chat history</h5>
                                    <p class="text-xs text-gray-500">Store your conversation history locally</p>
                                </div>
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="save-chat-toggle" class="sr-only peer" ${this.settings.saveChatHistory ? 'checked' : ''}>
                                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                                </label>
                            </div>
                            
                            <div class="flex items-center justify-between">
                                <div>
                                    <h5 class="text-sm font-medium">Enable emotion tracking</h5>
                                    <p class="text-xs text-gray-500">Allow camera access for emotion detection</p>
                                </div>
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="emotion-tracking-toggle" class="sr-only peer" ${this.settings.emotionTracking ? 'checked' : ''} ${this.settings.safeMode ? 'disabled' : ''}>
                                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 peer-disabled:opacity-50"></div>
                                </label>
                            </div>
                            
                            <div class="flex items-center justify-between">
                                <div>
                                    <h5 class="text-sm font-medium">Usage analytics</h5>
                                    <p class="text-xs text-gray-500">Help improve the app by sharing usage data</p>
                                </div>
                                <label class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="analytics-toggle" class="sr-only peer" ${this.settings.analytics ? 'checked' : ''} ${this.settings.safeMode ? 'disabled' : ''}>
                                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600 peer-disabled:opacity-50"></div>
                                </label>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-blue-50 p-4 rounded-lg text-sm text-blue-800">
                        <div class="flex">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-blue-600 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
                            </svg>
                            <div>
                                <p class="font-medium">Your privacy matters</p>
                                <p class="mt-1">We never sell your data. All processing happens locally in your browser when possible.</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="bg-gray-50 px-4 py-3 sm:px-6 flex justify-end space-x-3">
                    <button type="button" id="cancel-privacy-settings" class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                        Cancel
                    </button>
                    <button type="button" id="save-privacy-settings" class="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                        Save changes
                    </button>
                </div>
            </div>
        `;
        
        // Add to DOM
        document.body.appendChild(modal);
        
        // Add event listeners
        modal.querySelector('#close-privacy-modal').addEventListener('click', () => {
            modal.remove();
        });
        
        modal.querySelector('#cancel-privacy-settings').addEventListener('click', () => {
            modal.remove();
        });
        
        // Handle safe mode toggle
        const safeModeToggle = modal.querySelector('#safe-mode-toggle');
        const emotionToggle = modal.querySelector('#emotion-tracking-toggle');
        const analyticsToggle = modal.querySelector('#analytics-toggle');
        
        safeModeToggle.addEventListener('change', (e) => {
            const isChecked = e.target.checked;
            emotionToggle.disabled = isChecked;
            analyticsToggle.disabled = isChecked;
            
            if (isChecked) {
                emotionToggle.checked = false;
                analyticsToggle.checked = false;
            }
        });
        
        // Save settings
        modal.querySelector('#save-privacy-settings').addEventListener('click', () => {
            this.settings = {
                safeMode: safeModeToggle.checked,
                saveChatHistory: modal.querySelector('#save-chat-toggle').checked,
                emotionTracking: emotionToggle.checked,
                analytics: analyticsToggle.checked,
                dataCollection: !safeModeToggle.checked
            };
            
            this.saveSettings();
            modal.remove();
        });
        
        // Close on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                modal.remove();
            }
        });
    }
    
    updateUI() {
        // Update any UI elements that reflect privacy settings
        const privacyButton = document.getElementById('privacy-settings-btn');
        if (privacyButton) {
            if (this.settings.safeMode) {
                privacyButton.classList.add('text-red-600');
                privacyButton.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
                    </svg>
                    <span>Safe Mode</span>
                `;
            } else {
                privacyButton.classList.remove('text-red-600');
                privacyButton.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
                    </svg>
                    <span>Privacy</span>
                `;
            }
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

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.privacyMode = new PrivacyMode();
});
