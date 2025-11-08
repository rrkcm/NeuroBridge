class EmpathyAssistant {
    constructor() {
        this.suggestionsContainer = document.getElementById('suggestions');
        this.suggestionList = document.getElementById('suggestion-list');
        this.currentContext = [];
        this.conversationHistory = [];
        this.emotionHistory = [];
        this.toneHistory = [];
        this.setupEventListeners();
        this.initializeUI();
    }

    initializeUI() {
        // Create and inject the tone indicator
        const chatInput = document.getElementById('user-input');
        const chatContainer = chatInput.parentElement;
        
        // Create tone indicator
        this.toneIndicator = document.createElement('div');
        this.toneIndicator.className = 'text-xs text-gray-400 mb-1 hidden';
        this.toneIndicator.innerHTML = `
            <span class="tone-indicator">Tone: <span id="current-tone">Neutral</span></span>
            <button id="rephrase-btn" class="ml-2 text-blue-400 hover:text-blue-300 text-xs hidden">
                <i class="fas fa-magic mr-1"></i>Rephrase
            </button>
        `;
        chatContainer.insertBefore(this.toneIndicator, chatInput);
        
        // Add event listener for rephrase button
        document.getElementById('rephrase-btn')?.addEventListener('click', () => this.handleRephrase());
        
        // Add input event for real-time tone analysis
        chatInput.addEventListener('input', (e) => this.analyzeTone(e.target.value));
    }

    setupEventListeners() {
        // Listen for emotion changes from the detector
        document.addEventListener('emotionChange', (e) => {
            this.handleEmotionChange(e.detail.emotion);
        });

        // Listen for new messages in the chat
        document.addEventListener('newMessage', (e) => {
            this.analyzeConversation(e.detail);
        });
    }

    handleEmotionChange(emotion) {
        this.emotionHistory.push({
            emotion,
            timestamp: new Date().toISOString()
        });

        // Keep only the last 50 emotions in history
        if (this.emotionHistory.length > 50) {
            this.emotionHistory.shift();
        }

        this.updateContextWithEmotion(emotion);
    }

    updateContextWithEmotion(emotion) {
        // Update context based on the current emotion
        const emotionContext = this.getEmotionContext(emotion);
        this.currentContext = [...this.currentContext, ...emotionContext];
        
        // Keep context size manageable
        if (this.currentContext.length > 10) {
            this.currentContext = this.currentContext.slice(-10);
        }
    }

    getEmotionContext(emotion) {
        const emotionContexts = {
            happy: [
                "User appears to be in a positive mood",
                "Continue the conversation positively"
            ],
            sad: [
                "User seems to be feeling down",
                "Show empathy and support"
            ],
            angry: [
                "User appears frustrated or upset",
                "Remain calm and understanding",
                "Avoid confrontational language"
            ],
            surprised: [
                "User seems surprised",
                "Acknowledge the surprise"
            ],
            neutral: [
                "User's emotional state is neutral",
                "Continue the conversation naturally"
            ]
        };

        return emotionContexts[emotion] || [];
    }

    analyzeConversation(message) {
        // Add message to conversation history
        const messageWithTone = {
            ...message,
            tone: this.detectTone(message.content),
            timestamp: new Date().toISOString()
        };
        
        this.conversationHistory.push(messageWithTone);
        this.toneHistory.push({
            tone: messageWithTone.tone,
            timestamp: messageWithTone.timestamp
        });

        // Keep conversation history manageable
        if (this.conversationHistory.length > 20) {
            this.conversationHistory.shift();
        }
        if (this.toneHistory.length > 50) {
            this.toneHistory.shift();
        }

        // Generate suggestions based on context
        this.generateSuggestions();
    }
    
    analyzeTone(text) {
        if (!text.trim()) {
            this.toneIndicator.classList.add('hidden');
            return 'neutral';
        }

        // Enhanced tone analysis
        const words = text.toLowerCase().split(/\s+/);
        let score = 0;
        
        // Tone indicators (expanded list)
        const toneIndicators = {
            // Harsh indicators (negative score)
            negative: {
                words: ['angry', 'hate', 'stupid', 'idiot', 'fail', 'bad', 'wrong', 'never', 'always', 
                       'terrible', 'awful', 'worst', 'useless', 'pointless', 'annoying', 'hate', 'dislike',
                       'can\'t', 'won\'t', 'don\'t', 'shouldn\'t', 'couldn\'t', 'wouldn\'t', 'isn\'t',
                       'aren\'t', 'wasn\'t', 'weren\'t'],
                score: -2
            },
            // Gentle indicators (positive score)
            positive: {
                words: ['please', 'thanks', 'thank you', 'appreciate', 'help', 'understand', 'maybe', 'perhaps',
                      'could you', 'would you', 'might you', 'possibly', 'kindly', 'grateful', 'appreciated',
                      'wonderful', 'great', 'good', 'nice', 'helpful', 'support', 'like', 'love', 'happy'],
                score: 1
            },
            // Intensifiers (multiply the effect of adjacent words)
            intensifiers: {
                words: ['very', 'really', 'extremely', 'incredibly', 'absolutely', 'totally', 'completely',
                       'utterly', 'especially', 'particularly'],
                multiplier: 1.5
            },
            // Negations (reverse the effect of the next word)
            negations: {
                words: ['not', 'isn\'t', 'aren\'t', 'wasn\'t', 'weren\'t', 'don\'t', 'doesn\'t', 'didn\'t',
                       'can\'t', 'couldn\'t', 'won\'t', 'wouldn\'t', 'shouldn\'t', 'mustn\'t', 'mightn\'t']
            },
            // Punctuation that might indicate tone
            punctuation: {
                items: {
                    '!': 0.5,    // Excitement or emphasis
                    '?': 0.2,    // Questioning
                    '...': -0.3, // Uncertainty or trailing off
                    '!!!': 1,    // Strong emphasis
                    '??': 0.3,   // Strong questioning
                    '?!': 0.4,   // Surprise or disbelief
                    '!?': 0.4    // Surprise or disbelief
                }
            },
            // Emojis and emoticons
            emojis: {
                positive: [':)', ':-)', '=)', ':D', ':-D', '=D', ';)', ';-)', '^_^', '^^', ':>', ':]',
                         '😊', '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😇', '🙂', '😍', '🥰', '😘', '😗', '😙', '😚', '🤗', '🤩', '🥳', '😎', '🤓', '🧐'],
                negative: [':(', ':-(', '=(', '>:(', 'D:', 'D=', 'D-:', '>:[', ':@', '>@', '>:[', ':@', '>@',
                          '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '😤', '😠', '😡', '🤬', '😒', '😑', '😤', '😾', '😿', '😈', '👿']
            }
        };

        let previousWordWasIntensifier = false;
        let previousWordWasNegation = false;
        let lastScore = 0;

        // Analyze each word
        for (let i = 0; i < words.length; i++) {
            const word = words[i].toLowerCase().replace(/[^\w\s]/gi, ''); // Remove punctuation
            
            // Skip empty words
            if (!word) continue;

            // Check for harsh words
            if (toneIndicators.negative.words.includes(word)) {
                lastScore = toneIndicators.negative.score;
                if (previousWordWasIntensifier) lastScore *= toneIndicators.intensifiers.multiplier;
                if (previousWordWasNegation) lastScore *= -1;
                score += lastScore;
            }
            
            // Check for gentle words
            if (toneIndicators.positive.words.includes(word)) {
                lastScore = toneIndicators.positive.score;
                if (previousWordWasIntensifier) lastScore *= toneIndicators.intensifiers.multiplier;
                if (previousWordWasNegation) lastScore *= -1;
                score += lastScore;
            }

            // Check for intensifiers (affect the next word)
            previousWordWasIntensifier = toneIndicators.intensifiers.words.includes(word);
            
            // Check for negations (affect the next word)
            previousWordWasNegation = toneIndicators.negations.words.includes(word);
            
            // Reset flags if we've used them
            if (previousWordWasIntensifier || previousWordWasNegation) {
                lastScore = 0; // Reset lastScore if we're in a modifier
            }
        }

        // Check for emojis and emoticons
        const textLower = text.toLowerCase();
        const positiveEmojiCount = toneIndicators.emojis.positive.filter(emoji => 
            textLower.includes(emoji)
        ).length;
        
        const negativeEmojiCount = toneIndicators.emojis.negative.filter(emoji => 
            textLower.includes(emoji)
        ).length;
        
        score += (positiveEmojiCount * 1.5);
        score -= (negativeEmojiCount * 1.5);

        // Check punctuation patterns
        for (const [punct, punctScore] of Object.entries(toneIndicators.punctuation.items)) {
            const matches = text.match(new RegExp('\\' + punct.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || [];
            score += matches.length * punctScore;
        }

        // Determine tone based on score
        let tone;
        if (score <= -3) tone = 'harsh';
        else if (score >= 3) tone = 'gentle';
        else tone = 'neutral';

        // Update UI and return result
        this.updateToneIndicator(tone, score);
        return { tone, score };
    }
    
    updateToneIndicator(tone, score = 0) {
        const toneElement = document.getElementById('current-tone');
        if (!toneElement) return;

        // Map tone to display text and emoji
        const toneDisplay = {
            'harsh': { text: 'Harsh', emoji: '⚠️', color: 'red-400' },
            'neutral': { text: 'Neutral', emoji: '↔️', color: 'yellow-400' },
            'gentle': { text: 'Gentle', emoji: '💛', color: 'green-400' }
        };

        // Update tone display
        const display = toneDisplay[tone] || toneDisplay['neutral'];
        toneElement.innerHTML = `${display.text} ${display.emoji} <span class="text-xs opacity-75">(${score > 0 ? '+' : ''}${score.toFixed(1)})</span>`;
        
        // Update styles based on tone
        const indicator = this.toneIndicator;
        indicator.classList.remove('hidden');
        
        // Remove previous tone classes
        indicator.classList.remove('text-red-400', 'text-yellow-400', 'text-green-400', 'bg-red-50', 'bg-yellow-50', 'bg-green-50', 'border', 'border-red-200', 'border-yellow-200', 'border-green-200', 'px-2', 'py-1', 'rounded');
        
        // Add appropriate class based on tone
        indicator.classList.add(`text-${display.color}`, `bg-${display.color.replace('400', '50')}`, 'border', `border-${display.color.replace('400', '200')}`, 'px-2', 'py-1', 'rounded', 'inline-flex', 'items-center');
        
        // Add tooltip with more detailed feedback
        indicator.title = this.getToneFeedback(tone, score);
        
        // Show/hide rephrase button
        const rephraseBtn = document.getElementById('rephrase-btn');
        if (rephraseBtn) {
            if (tone === 'harsh' || (tone === 'neutral' && score < 0)) {
                rephraseBtn.classList.remove('hidden');
                rephraseBtn.innerHTML = `<i class="fas fa-magic mr-1"></i>Rephrase (${display.emoji})`;
            } else {
                rephraseBtn.classList.add('hidden');
            }
        }
    }
    
    getToneFeedback(tone, score) {
        const feedback = {
            harsh: [
                "Your message might come across as confrontational.",
                "This could be interpreted as aggressive. Consider softening your language.",
                "The tone seems a bit strong. Would you like to rephrase?"
            ],
            neutral: [
                "Your tone is neutral. Consider adding positive language for better engagement.",
                "The message is clear but could use more warmth.",
                "This is a good start. Adding more context could help."
            ],
            gentle: [
                "Great job! Your tone is warm and professional.",
                "This message is clear and considerate.",
                "Your communication style is positive and engaging."
            ]
        };
        
        // Select feedback based on tone and score intensity
        const intensity = Math.min(Math.floor(Math.abs(score) / 2), 2);
        const toneFeedback = feedback[tone] || feedback.neutral;
        
        // Add specific feedback based on score
        let specificFeedback = '';
        if (tone === 'harsh' && score < -5) {
            specificFeedback = " This message contains several potentially harsh elements that could be reworded.";
        } else if (tone === 'gentle' && score > 5) {
            specificFeedback = " Your message is very positive and considerate!";
        }
        
        return toneFeedback[intensity] + specificFeedback;
    }

    async handleRephrase() {
        const input = document.getElementById('user-input');
        if (!input || !input.value.trim()) return;

        const originalText = input.value;
        
        try {
            // Show loading state
            const rephraseBtn = document.getElementById('rephrase-btn');
            const originalBtnText = rephraseBtn.innerHTML;
            rephraseBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-1"></i>Rephrasing...';
            rephraseBtn.disabled = true;
            
            // Get rephrased text (using AI service in production)
            const rephrased = await this.getAIDrivenRephrase(originalText);
            
            // Show comparison before applying
            this.showRephraseComparison(originalText, rephrased);
            
            // Update button state
            rephraseBtn.innerHTML = originalBtnText;
            rephraseBtn.disabled = false;
            
        } catch (error) {
            console.error('Rephrase failed:', error);
            this.showToast('Failed to rephrase. Please try again.', 'error');
            const rephraseBtn = document.getElementById('rephrase-btn');
            if (rephraseBtn) {
                rephraseBtn.innerHTML = originalBtnText;
                rephraseBtn.disabled = false;
            }
        }
    }
    
    async getAIDrivenRephrase(text) {
        // In a production environment, this would call an AI service
        // For now, we'll use a simple rule-based approach with some common patterns
        
        // Common patterns for rephrasing
        const rephrasePatterns = [
            // Negative to constructive
            { 
                regex: /(why (can'?t|don'?t|won'?t|doesn'?t|didn'?t|haven'?t|hasn'?t|hadn'?t|shouldn'?t|wouldn'?t|couldn'?t) you)/gi, 
                replacement: 'Could you help me understand why you'
            },
            { 
                regex: /(you (can'?t|don'?t|won'?t|doesn'?t|didn'?t|haven'?t|hasn'?t|hadn'?t|shouldn'?t|wouldn'?t|couldn'?t))/gi, 
                replacement: 'I notice that you may have some concerns about this'
            },
            // Accusatory to inquisitive
            { 
                regex: /you (always|never) (.*?)([.!?]|$)/gi, 
                replacement: 'I\'ve noticed that sometimes $2. Could you help me understand why that might be?'
            },
            // Demands to requests
            { 
                regex: /(give me|I need|I want) (.*?)([.!?]|$)/gi, 
                replacement: 'Would it be possible to get $2?'
            },
            // Negative emphasis to neutral
            { 
                regex: /(terrible|awful|horrible|worst|useless|pointless|annoying)/gi, 
                replacement: 'concerning'
            },
            // Add more patterns as needed
        ];

        // Apply rephrasing patterns
        let result = text;
        rephrasePatterns.forEach(pattern => {
            result = result.replace(pattern.regex, pattern.replacement);
        });

        // If no patterns matched, add a softening phrase
        if (result === text) {
            const softeners = [
                'I was wondering if ', 
                'I\'d appreciate it if ', 
                'Would it be possible to ',
                'I was hoping we could ',
                'Could we explore ',
                'I\'d like to discuss '
            ];
            
            const randomSofteners = softeners[Math.floor(Math.random() * softeners.length)];
            result = randomSofteners + result.toLowerCase();
        }

        // Ensure the sentence ends with proper punctuation
        if (!/[.!?]$/.test(result)) {
            result += '.';
        }

        // Capitalize first letter
        result = result.charAt(0).toUpperCase() + result.slice(1);
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Show success message
        this.showToast('Message rephrased successfully!', 'success');
        
        return result;
    }

    async generateSuggestions() {
        try {
            // Get the current emotion from the detector
            const currentEmotion = window.emotionDetector?.getCurrentEmotion() || 'neutral';
            
            // Prepare the context for the suggestion
            const context = {
                currentEmotion,
                recentEmotions: this.emotionHistory.slice(-5).map(e => e.emotion),
                lastMessages: this.conversationHistory.slice(-3)
            };

            // Generate suggestions based on the context
            const suggestions = this.getContextualSuggestions(context, userInput);
            
            // Display the suggestions
            this.displaySuggestions(suggestions);
            
        } catch (error) {
            console.error('Error generating suggestions:', error);
        }
    }

    getContextualSuggestions(context, userInput) {
        const { currentEmotion, recentEmotions } = context;
        const suggestions = [];
        const input = userInput.toLowerCase();

        // Emotion-based suggestions
        if (currentEmotion === 'sad' || recentEmotions.includes('sad')) {
            suggestions.push("I can see this is tough for you. Would you like to talk more about it?");
            suggestions.push("I'm here to listen. Take your time.");
            suggestions.push("That sounds really difficult. How can I support you right now?");
        } 
        else if (currentEmotion === 'angry' || recentEmotions.includes('angry')) {
            suggestions.push("I hear your frustration. Let's work through this together.");
            suggestions.push("I can see you're upset. Would it help to take a moment?");
        }
        else if (currentEmotion === 'happy' || recentEmotion === 'happy') {
            suggestions.push("I'm glad to see you're feeling positive! What's making you happy today?");
        }

        // Content-based suggestions
        if (input.includes('?')) {
            suggestions.push("That's an interesting question. Let me think about that...");
            suggestions.push("I understand you're looking for information. Let me help with that.");
        }

        if (input.includes('!')) {
            suggestions.push("I can see this is important to you.");
        }

        // Default suggestions if none matched
        if (suggestions.length === 0) {
            suggestions.push("I understand. Please tell me more.");
            suggestions.push("That's interesting. Could you elaborate?");
            suggestions.push("I'm here to listen. What else is on your mind?");
        }

        return suggestions.slice(0, 3); // Return max 3 suggestions
    }

    displaySuggestions(suggestions) {
        // Clear previous suggestions
        this.suggestionList.innerHTML = '';
        
        // Add new suggestions
        suggestions.forEach((suggestion, index) => {
            const suggestionElement = document.createElement('div');
            suggestionElement.className = 'suggestion-item p-2 hover:bg-indigo-100 rounded cursor-pointer text-sm text-indigo-800';
            suggestionElement.textContent = suggestion;
            
            // Add click handler to insert suggestion into chat
            suggestionElement.addEventListener('click', () => {
                this.useSuggestion(suggestion);
            });
            
            this.suggestionList.appendChild(suggestionElement);
        });
        
        // Show the suggestions container
        this.suggestionsContainer.classList.remove('hidden');
    }

    useSuggestion(suggestion) {
        // Hide suggestions
        this.suggestionsContainer.classList.add('hidden');
        
        // Dispatch event to add the suggestion to the chat
        const event = new CustomEvent('useSuggestion', { 
            detail: { suggestion } 
        });
        document.dispatchEvent(event);
    }

    getConversationAnalysis() {
        // Analyze the conversation for insights
        const emotionCounts = {};
        this.emotionHistory.forEach(entry => {
            emotionCounts[entry.emotion] = (emotionCounts[entry.emotion] || 0) + 1;
        });

        // Get most common emotion
        let dominantEmotion = 'neutral';
        let maxCount = 0;
        for (const [emotion, count] of Object.entries(emotionCounts)) {
            if (count > maxCount) {
                maxCount = count;
                dominantEmotion = emotion;
            }
        }

        return {
            totalMessages: this.conversationHistory.length,
            emotionDistribution: emotionCounts,
            dominantEmotion,
            conversationTopics: this.analyzeTopics(),
            sentimentTrend: this.analyzeSentimentTrend()
        };
    }

    analyzeTopics() {
        // Simple topic extraction (can be enhanced with NLP)
        const topics = new Set();
        const commonWords = new Set(['the', 'and', 'you', 'that', 'have', 'for', 'with', 'this', 'are']);
        
        this.conversationHistory.forEach(entry => {
            const words = entry.content.toLowerCase().split(/\s+/);
            words.forEach(word => {
                if (word.length > 4 && !commonWords.has(word)) {
                    topics.add(word);
                }
            });
        });
        
        return Array.from(topics).slice(0, 5); // Return top 5 topics
    }

    analyzeSentimentTrend() {
        // Simple sentiment trend analysis
        if (this.emotionHistory.length < 2) return 'neutral';
        
        const recentEmotions = this.emotionHistory.slice(-5);
        const emotionScores = {
            'happy': 2,
            'surprised': 1,
            'neutral': 0,
            'sad': -1,
            'angry': -2,
            'fearful': -1.5,
            'disgusted': -1.5
        };
        
        let totalScore = 0;
        recentEmotions.forEach(entry => {
            totalScore += emotionScores[entry.emotion] || 0;
        });
        
        const averageScore = totalScore / recentEmotions.length;
        
        if (averageScore > 0.5) return 'improving';
        if (averageScore < -0.5) return 'declining';
        return 'stable';
    }
}

// Initialize empathy assistant when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.empathyAssistant = new EmpathyAssistant();
});
