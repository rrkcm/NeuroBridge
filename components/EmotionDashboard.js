class EmotionDashboard {
    constructor() {
        this.container = document.getElementById('emotion-dashboard');
        this.chart = null;
        this.emotionData = [];
        this.initialize();
    }

    async initialize() {
        if (!this.container) return;
        
        // Initialize the dashboard UI
        this.render();
        
        // Load initial data
        await this.loadData();
        
        // Set up auto-refresh
        setInterval(() => this.loadData(), 30000); // Refresh every 30 seconds
    }

    async loadData() {
        try {
            // In a real app, this would fetch from your API
            const response = await fetch('/api/emotion-data');
            const data = await response.json();
            this.emotionData = data.emotions;
            this.updateDashboard();
        } catch (error) {
            console.error('Error loading emotion data:', error);
        }
    }

    render() {
        this.container.innerHTML = `
            <div class="dashboard-container p-6 bg-white rounded-lg shadow">
                <h2 class="text-2xl font-bold mb-4">Emotion Timeline</h2>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div class="md:col-span-2">
                        <div class="bg-gray-50 p-4 rounded-lg">
                            <div class="h-64" id="emotion-chart"></div>
                        </div>
                    </div>
                    <div class="space-y-4">
                        <div class="bg-indigo-50 p-4 rounded-lg">
                            <h3 class="font-medium text-indigo-800">Empathy Index</h3>
                            <div class="text-3xl font-bold text-indigo-600 my-2" id="empathy-index">--</div>
                            <div class="text-sm text-gray-500">Based on recent interactions</div>
                        </div>
                        <div class="bg-white border rounded-lg p-4">
                            <h3 class="font-medium text-gray-700 mb-2">Session Summary</h3>
                            <div id="session-summary">
                                <div class="animate-pulse space-y-2">
                                    <div class="h-4 bg-gray-200 rounded w-3/4"></div>
                                    <div class="h-4 bg-gray-200 rounded w-1/2"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4" id="emotion-cards">
                    <!-- Emotion cards will be inserted here -->
                </div>
            </div>
        `;

        this.initializeChart();
    }

    initializeChart() {
        if (window.Chart) {
            const ctx = document.getElementById('emotion-chart').getContext('2d');
            this.chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Emotion Score',
                        data: [],
                        borderColor: '#4f46e5',
                        tension: 0.3,
                        fill: true,
                        backgroundColor: 'rgba(79, 70, 229, 0.1)'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                                callback: function(value) {
                                    return value + '%';
                                }
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `Emotion: ${context.raw.emotion || 'Neutral'}`;
                                }
                            }
                        }
                    }
                }
            });
        }
    }

    updateDashboard() {
        if (!this.emotionData.length) return;

        // Update chart
        if (this.chart) {
            const labels = this.emotionData.map((_, i) => `T-${this.emotionData.length - i}`);
            this.chart.data.labels = labels;
            this.chart.data.datasets[0].data = this.emotionData.map(entry => ({
                x: entry.timestamp,
                y: entry.score,
                emotion: entry.emotion
            }));
            this.chart.update();
        }

        // Update empathy index
        const empathyIndex = this.calculateEmpathyIndex();
        const indexElement = document.getElementById('empathy-index');
        if (indexElement) {
            indexElement.textContent = empathyIndex;
        }

        // Update session summary
        this.updateSessionSummary();

        // Update emotion cards
        this.updateEmotionCards();
    }

    calculateEmpathyIndex() {
        if (!this.emotionData.length) return 0;
        
        const positiveEmotions = ['happy', 'surprised'];
        const negativeEmotions = ['sad', 'angry', 'fearful', 'disgusted'];
        
        let positiveCount = 0;
        let negativeCount = 0;
        
        this.emotionData.forEach(entry => {
            if (positiveEmotions.includes(entry.emotion)) {
                positiveCount++;
            } else if (negativeEmotions.includes(entry.emotion)) {
                negativeCount++;
            }
        });
        
        const total = this.emotionData.length;
        const score = Math.round(((positiveCount - negativeCount) / total) * 50 + 50);
        return Math.min(100, Math.max(0, score)); // Ensure score is between 0-100
    }

    updateSessionSummary() {
        const summaryElement = document.getElementById('session-summary');
        if (!summaryElement) return;

        const emotionCounts = {};
        this.emotionData.forEach(entry => {
            emotionCounts[entry.emotion] = (emotionCounts[entry.emotion] || 0) + 1;
        });

        const total = this.emotionData.length;
        const mostCommonEmotion = Object.entries(emotionCounts)
            .sort((a, b) => b[1] - a[1])[0]?.[0] || 'neutral';
            
        const emotionPercent = Math.round((emotionCounts[mostCommonEmotion] / total) * 100);

        summaryElement.innerHTML = `
            <div class="space-y-2">
                <div>You've been <span class="font-medium">${this.getEmotionLabel(mostCommonEmotion)}</span> for ${emotionPercent}% of the session</div>
                <div class="w-full bg-gray-200 rounded-full h-2.5">
                    <div class="bg-indigo-600 h-2.5 rounded-full" style="width: ${emotionPercent}%"></div>
                </div>
                <div class="text-sm text-gray-500">Based on ${total} emotion readings</div>
            </div>
        `;
    }

    updateEmotionCards() {
        const container = document.getElementById('emotion-cards');
        if (!container) return;

        const emotionStats = this.calculateEmotionStats();
        
        container.innerHTML = Object.entries(emotionStats).map(([emotion, stats]) => `
            <div class="bg-white border rounded-lg p-4">
                <div class="flex items-center justify-between">
                    <div>
                        <div class="text-sm font-medium text-gray-500">${this.getEmotionLabel(emotion)}</div>
                        <div class="text-2xl font-bold">${stats.percentage}%</div>
                    </div>
                    <div class="text-3xl">${this.getEmoji(emotion)}</div>
                </div>
                <div class="mt-2 w-full bg-gray-200 rounded-full h-2">
                    <div class="bg-indigo-600 h-2 rounded-full" style="width: ${stats.percentage}%"></div>
                </div>
            </div>
        `).join('');
    }

    calculateEmotionStats() {
        const emotionCounts = {};
        const total = this.emotionData.length || 1; // Avoid division by zero
        
        // Initialize all possible emotions
        const allEmotions = ['happy', 'sad', 'angry', 'surprised', 'fearful', 'disgusted', 'neutral'];
        allEmotions.forEach(emotion => {
            emotionCounts[emotion] = 0;
        });
        
        // Count actual emotions
        this.emotionData.forEach(entry => {
            emotionCounts[entry.emotion] = (emotionCounts[entry.emotion] || 0) + 1;
        });
        
        // Convert to percentages
        const stats = {};
        Object.entries(emotionCounts).forEach(([emotion, count]) => {
            stats[emotion] = {
                count,
                percentage: Math.round((count / total) * 100)
            };
        });
        
        return stats;
    }

    getEmotionLabel(emotion) {
        const labels = {
            happy: 'Happy',
            sad: 'Sad',
            angry: 'Angry',
            surprised: 'Surprised',
            fearful: 'Fearful',
            disgusted: 'Disgusted',
            neutral: 'Neutral'
        };
        return labels[emotion] || emotion;
    }

    getEmoji(emotion) {
        const emojis = {
            happy: '😊',
            sad: '😢',
            angry: '😠',
            surprised: '😲',
            fearful: '😨',
            disgusted: '🤢',
            neutral: '😐'
        };
        return emojis[emotion] || '❓';
    }
}

// Initialize dashboard when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.emotionDashboard = new EmotionDashboard();
});
