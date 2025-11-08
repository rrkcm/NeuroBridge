class Dashboard {
    constructor() {
        this.dashboardModal = document.getElementById('dashboard-modal');
        this.dashboardContent = document.getElementById('dashboard-content');
        this.charts = {};
        this.emotionData = [];
        this.setupEventListeners();
        this.initializeDashboard();
    }

    setupEventListeners() {
        // Toggle dashboard modal
        document.getElementById('view-dashboard')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showDashboard();
        });

        // Close dashboard when clicking the close button
        document.getElementById('close-dashboard')?.addEventListener('click', () => {
            this.hideDashboard();
        });

        // Close dashboard when clicking outside the modal
        this.dashboardModal?.addEventListener('click', (e) => {
            if (e.target === this.dashboardModal) {
                this.hideDashboard();
            }
        });
    }

    showDashboard() {
        if (!this.dashboardModal) return;
        
        // Show loading state
        this.dashboardContent.innerHTML = `
            <div class="flex justify-center items-center h-64">
                <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                <span class="ml-4 text-gray-600">Generating insights...</span>
            </div>
        `;
        
        // Show modal
        this.dashboardModal.classList.remove('hidden');
        
        // Generate dashboard content after a short delay to allow for animation
        setTimeout(() => this.generateDashboardContent(), 300);
    }

    hideDashboard() {
        if (this.dashboardModal) {
            this.dashboardModal.classList.add('hidden');
        }
    }

    async initializeDashboard() {
        if (!window.location.pathname.includes('dashboard.html')) return;
        
        try {
            // Load emotion data from localStorage or initialize with sample data
            this.emotionData = this.loadEmotionData();
            
            // Initialize charts
            this.initializeCharts();
            
            // Update dashboard with real data
            this.updateDashboard();
            
            // Simulate real-time updates (in a real app, this would come from WebSocket)
            this.setupRealTimeUpdates();
            
        } catch (error) {
            console.error('Error initializing dashboard:', error);
        }
    }
    
    loadEmotionData() {
        // Try to load from localStorage
        const savedData = localStorage.getItem('neurobridge_emotion_data');
        if (savedData) {
            return JSON.parse(savedData);
        }
        
        // Generate sample data if none exists
        return this.generateSampleData();
    }
    
    generateSampleData() {
        const emotions = ['happy', 'sad', 'neutral', 'angry', 'surprised'];
        const data = [];
        const now = new Date();
        
        // Generate data for the last 30 minutes
        for (let i = 30; i >= 0; i--) {
            const timestamp = new Date(now - i * 60000);
            const emotion = emotions[Math.floor(Math.random() * emotions.length)];
            
            data.push({
                timestamp: timestamp.toISOString(),
                emotion,
                confidence: Math.random() * 0.5 + 0.5, // 0.5 to 1.0
                source: 'camera',
                sessionId: 'sample-session'
            });
        }
        
        return data;
    }
    
    initializeCharts() {
        // Initialize timeline chart
        const timelineCtx = document.getElementById('emotionTimelineChart')?.getContext('2d');
        if (timelineCtx) {
            this.charts.timeline = new Chart(timelineCtx, {
                type: 'line',
                data: {
                    labels: [],
                    datasets: [{
                        label: 'Emotion Score',
                        data: [],
                        borderColor: 'rgb(99, 102, 241)',
                        tension: 0.3,
                        fill: true,
                        backgroundColor: 'rgba(99, 102, 241, 0.2)'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 1,
                            grid: {
                                color: 'rgba(255, 255, 255, 0.1)'
                            },
                            ticks: {
                                color: 'rgba(255, 255, 255, 0.7)'
                            }
                        },
                        x: {
                            grid: {
                                display: false
                            },
                            ticks: {
                                color: 'rgba(255, 255, 255, 0.7)'
                            }
                        }
                    },
                    plugins: {
                        legend: {
                            labels: {
                                color: 'rgba(255, 255, 255, 0.7)'
                            }
                        }
                    }
                }
            });
        }
        
        // Initialize distribution chart
        const distCtx = document.getElementById('emotionDistributionChart')?.getContext('2d');
        if (distCtx) {
            this.charts.distribution = new Chart(distCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Happy', 'Sad', 'Neutral', 'Angry', 'Surprised'],
                    datasets: [{
                        data: [0, 0, 0, 0, 0],
                        backgroundColor: [
                            'rgba(74, 222, 128, 0.8)',
                            'rgba(59, 130, 246, 0.8)',
                            'rgba(156, 163, 175, 0.8)',
                            'rgba(248, 113, 113, 0.8)',
                            'rgba(251, 191, 36, 0.8)'
                        ],
                        borderWidth: 0,
                        hoverOffset: 10
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'right',
                            labels: {
                                color: 'rgba(255, 255, 255, 0.7)',
                                padding: 20,
                                font: {
                                    size: 12
                                }
                            }
                        }
                    },
                    cutout: '70%'
                }
            });
        }
    }
    
    updateDashboard() {
        if (!this.emotionData.length) return;
        
        // Update stats
        this.updateStats();
        
        // Update charts
        this.updateTimelineChart();
        this.updateDistributionChart();
        
        // Update recent emotions
        this.updateRecentEmotions();
        
        // Update session summary
        this.updateSessionSummary();
    }
    
    updateStats() {
        // Calculate dominant emotion
        const emotionCounts = {};
        this.emotionData.forEach(entry => {
            emotionCounts[entry.emotion] = (emotionCounts[entry.emotion] || 0) + 1;
        });
        
        let dominantEmotion = 'Neutral';
        let maxCount = 0;
        Object.entries(emotionCounts).forEach(([emotion, count]) => {
            if (count > maxCount) {
                maxCount = count;
                dominantEmotion = emotion.charAt(0).toUpperCase() + emotion.slice(1);
            }
        });
        
        // Update DOM elements
        const setElementText = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };
        
        setElementText('dominant-emotion', dominantEmotion);
        setElementText('empathy-index', this.calculateEmpathyIndex().toFixed(1) + '/10');
        setElementText('session-duration', this.calculateSessionDuration());
        setElementText('message-count', this.emotionData.length);
    }
    
    calculateEmpathyIndex() {
        if (!this.emotionData.length) return 0;
        
        const emotionScores = {
            happy: 9,
            surprised: 8,
            neutral: 6,
            sad: 4,
            angry: 2
        };
        
        const totalScore = this.emotionData.reduce((sum, entry) => {
            return sum + (emotionScores[entry.emotion] || 5) * entry.confidence;
        }, 0);
        
        // Normalize to 0-10 scale
        return (totalScore / this.emotionData.length).toFixed(1);
    }
    
    calculateSessionDuration() {
        if (this.emotionData.length < 2) return '0m';
        
        const first = new Date(this.emotionData[0].timestamp);
        const last = new Date(this.emotionData[this.emotionData.length - 1].timestamp);
        const diffMinutes = Math.round((last - first) / 60000);
        
        if (diffMinutes < 60) return `${diffMinutes}m`;
        
        const hours = Math.floor(diffMinutes / 60);
        const minutes = diffMinutes % 60;
        return `${hours}h ${minutes}m`;
    }
    
    updateTimelineChart() {
        if (!this.charts.timeline) return;
        
        // Get last 20 data points for the timeline
        const recentData = this.emotionData.slice(-20);
        
        this.charts.timeline.data.labels = recentData.map(entry => 
            new Date(entry.timestamp).toLocaleTimeString()
        );
        
        // Convert emotions to numerical values for the y-axis
        const emotionValues = {
            happy: 0.9,
            surprised: 0.7,
            neutral: 0.5,
            sad: 0.3,
            angry: 0.1
        };
        
        this.charts.timeline.data.datasets[0].data = recentData.map(entry => 
            (emotionValues[entry.emotion] || 0.5) * entry.confidence
        );
        
        this.charts.timeline.update();
    }
    
    updateDistributionChart() {
        if (!this.charts.distribution) return;
        
        const emotionCounts = {
            happy: 0,
            sad: 0,
            neutral: 0,
            angry: 0,
            surprised: 0
        };
        
        // Count each emotion
        this.emotionData.forEach(entry => {
            if (emotionCounts.hasOwnProperty(entry.emotion)) {
                emotionCounts[entry.emotion]++;
            }
        });
        
        // Update chart data
        this.charts.distribution.data.datasets[0].data = [
            emotionCounts.happy,
            emotionCounts.sad,
            emotionCounts.neutral,
            emotionCounts.angry,
            emotionCounts.surprised
        ];
        
        this.charts.distribution.update();
    }
    
    updateRecentEmotions() {
        const container = document.getElementById('recent-emotions');
        if (!container) return;
        
        // Get last 10 emotions
        const recentEmotions = this.emotionData.slice(-10);
        const emotionIcons = {
            happy: '😊',
            sad: '😢',
            neutral: '😐',
            angry: '😠',
            surprised: '😲'
        };
        
        container.innerHTML = recentEmotions.map(entry => {
            const time = new Date(entry.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            return `
                <div class="flex flex-col items-center mx-2 group relative">
                    <div class="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center text-xl cursor-pointer hover:scale-110 transition-transform" 
                         title="${entry.emotion} at ${time}">
                        ${emotionIcons[entry.emotion] || '❓'}
                    </div>
                    <span class="text-xs text-gray-400 mt-1">${time}</span>
                </div>
            `;
        }).join('');
    }
    
    updateSessionSummary() {
        const container = document.getElementById('session-summary');
        if (!container) return;
        
        const emotionCounts = {};
        this.emotionData.forEach(entry => {
            emotionCounts[entry.emotion] = (emotionCounts[entry.emotion] || 0) + 1;
        });
        
        const total = this.emotionData.length;
        const happyPercent = Math.round(((emotionCounts.happy || 0) / total) * 100);
        const calmPercent = Math.round((((emotionCounts.happy || 0) + (emotionCounts.neutral || 0)) / total) * 100);
        
        container.innerHTML = `
            <div class="bg-gray-800 bg-opacity-50 p-4 rounded-lg">
                <p class="mb-2">Your emotional state during this session:</p>
                <ul class="space-y-2 text-sm">
                    <li class="flex items-center">
                        <span class="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
                        You were <span class="font-medium text-green-400 mx-1">happy or positive</span> in <span class="font-medium">${happyPercent}%</span> of interactions
                    </li>
                    <li class="flex items-center">
                        <span class="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                        You maintained a <span class="font-medium text-blue-400 mx-1">calm or neutral</span> state for <span class="font-medium">${calmPercent}%</span> of the time
                    </li>
                    ${emotionCounts.angry ? `
                    <li class="flex items-center">
                        <span class="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
                        You showed signs of <span class="font-medium text-red-400 mx-1">frustration or anger</span> in 
                        <span class="font-medium">${Math.round(((emotionCounts.angry || 0) / total) * 100)}%</span> of interactions
                    </li>` : ''}
                </ul>
                <div class="mt-4 pt-4 border-t border-gray-700">
                    <p class="text-sm text-gray-400">Tip: Try to maintain a positive tone for more productive conversations.</p>
                </div>
            </div>
        `;
    }
    
    setupRealTimeUpdates() {
        // In a real app, this would connect to a WebSocket
        // For demo purposes, we'll simulate updates
        if (this.emotionData.length > 0) {
            setInterval(() => this.simulateNewData(), 5000);
        }
    }
    
    simulateNewData() {
        if (this.emotionData.length === 0) return;
        
        // Clone the last emotion data point and update the timestamp
        const lastDataPoint = {...this.emotionData[this.emotionData.length - 1]};
        lastDataPoint.timestamp = new Date().toISOString();
        
        // Occasionally change the emotion (20% chance)
        if (Math.random() < 0.2) {
            const emotions = ['happy', 'sad', 'neutral', 'angry', 'surprised'];
            lastDataPoint.emotion = emotions[Math.floor(Math.random() * emotions.length)];
            lastDataPoint.confidence = Math.random() * 0.3 + 0.7; // 0.7 to 1.0
        }
        
        this.emotionData.push(lastDataPoint);
        
        // Keep only the last 100 data points
        if (this.emotionData.length > 100) {
            this.emotionData.shift();
        }
        
        // Save to localStorage
        localStorage.setItem('neurobridge_emotion_data', JSON.stringify(this.emotionData));
        
        // Update the dashboard
        this.updateDashboard();
    }

    async generateDashboardContent() {
        try {
            // Get data from empathy assistant
            const analysis = window.empathyAssistant?.getConversationAnalysis() || {};
            
            // Generate HTML for the dashboard
            this.dashboardContent.innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <!-- Emotion Distribution Card -->
                    <div class="metric-card">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Emotion Distribution</h3>
                        <div class="h-48">
                            <canvas id="emotionChart"></canvas>
                        </div>
                    </div>

                    <!-- Conversation Overview -->
                    <div class="metric-card">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Conversation Overview</h3>
                        <div class="space-y-3">
                            <div class="flex justify-between">
                                <span class="text-gray-600">Total Messages:</span>
                                <span class="font-medium">${analysis.totalMessages || 0}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">Dominant Emotion:</span>
                                <span class="font-medium capitalize">${analysis.dominantEmotion || 'Neutral'}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">Sentiment Trend:</span>
                                <span class="font-medium">
                                    ${this.getTrendIcon(analysis.sentimentTrend || 'stable')}
                                    ${this.formatSentimentTrend(analysis.sentimentTrend || 'stable')}
                                </span>
                            </div>
                        </div>
                    </div>

                    <!-- Key Topics -->
                    <div class="metric-card">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Key Topics</h3>
                        <div class="flex flex-wrap gap-2">
                            ${this.renderTopics(analysis.conversationTopics || [])}
                        </div>
                    </div>

                    <!-- Emotion Timeline -->
                    <div class="metric-card md:col-span-2">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Emotion Timeline</h3>
                        <div class="h-64">
                            <canvas id="timelineChart"></canvas>
                        </div>
                    </div>

                    <!-- Suggestions -->
                    <div class="metric-card">
                        <h3 class="text-lg font-semibold text-gray-800 mb-4">Insights & Suggestions</h3>
                        <div class="space-y-3 text-sm">
                            ${this.generateInsights(analysis)}
                        </div>
                    </div>
                </div>
            `;

            // Render charts
            this.renderEmotionChart(analysis.emotionDistribution || {});
            this.renderTimelineChart();
            
        } catch (error) {
            console.error('Error generating dashboard:', error);
            this.dashboardContent.innerHTML = `
                <div class="text-center p-8">
                    <div class="text-red-500 text-5xl mb-4">⚠️</div>
                    <h3 class="text-lg font-medium text-gray-900 mb-2">Error Loading Dashboard</h3>
                    <p class="text-gray-600">We encountered an error while generating your dashboard. Please try again later.</p>
                    <button onclick="window.dashboard.showDashboard()" class="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
                        Try Again
                    </button>
                </div>
            `;
        }
    }

    renderTopics(topics) {
        if (!topics || topics.length === 0) {
            return '<div class="text-gray-500 italic">No topics detected yet</div>';
        }
        
        const colors = ['bg-indigo-100 text-indigo-800', 'bg-purple-100 text-purple-800', 'bg-blue-100 text-blue-800', 'bg-green-100 text-green-800', 'bg-yellow-100 text-yellow-800'];
        
        return topics.map((topic, index) => {
            const colorClass = colors[index % colors.length];
            return `<span class="px-3 py-1 rounded-full text-xs font-medium ${colorClass}">${topic}</span>`;
        }).join('');
    }

    generateInsights(analysis) {
        const insights = [];
        
        // Emotion-based insights
        if (analysis.dominantEmotion === 'happy') {
            insights.push('Your conversation has been mostly positive! Keep up the good energy!');
        } else if (analysis.dominantEmotion === 'sad') {
            insights.push('I noticed some sadness in the conversation. Would you like to talk about what\'s on your mind?');
        } else if (analysis.dominantEmotion === 'angry') {
            insights.push('I sense some frustration. Remember to take deep breaths and approach things calmly.');
        }
        
        // Sentiment trend insights
        if (analysis.sentimentTrend === 'improving') {
            insights.push('The conversation has been getting more positive over time.');
        } else if (analysis.sentimentTrend === 'declining') {
            insights.push('The conversation has taken a more negative turn recently.');
        }
        
        // General tips
        insights.push('Try to maintain a balance between speaking and listening for better conversations.');
        insights.push('Remember to take breaks during long conversations to reflect.');
        
        return insights.map(insight => 
            `<div class="flex items-start">
                <div class="flex-shrink-0 h-5 w-5 text-indigo-500">💡</div>
                <p class="ml-2 text-gray-700">${insight}</p>
            </div>`
        ).join('');
    }

    renderEmotionChart(emotionData) {
        const ctx = document.getElementById('emotionChart');
        if (!ctx) return;
        
        const labels = Object.keys(emotionData);
        const data = Object.values(emotionData);
        
        // Define colors for each emotion
        const backgroundColors = {
            'happy': 'rgba(255, 193, 7, 0.7)',
            'sad': 'rgba(33, 150, 243, 0.7)',
            'angry': 'rgba(244, 67, 54, 0.7)',
            'neutral': 'rgba(158, 158, 158, 0.7)',
            'surprised': 'rgba(233, 30, 99, 0.7)',
            'fearful': 'rgba(156, 39, 176, 0.7)',
            'disgusted': 'rgba(76, 175, 80, 0.7)'
        };
        
        const backgroundColor = labels.map(emotion => backgroundColors[emotion] || '#cccccc');
        
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels.map(emotion => this.capitalizeFirstLetter(emotion)),
                datasets: [{
                    data: data,
                    backgroundColor: backgroundColor,
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    renderTimelineChart() {
        const ctx = document.getElementById('timelineChart');
        if (!ctx) return;
        
        // Get emotion history from the detector
        const emotionHistory = window.emotionDetector?.getEmotionHistory() || [];
        
        if (emotionHistory.length === 0) {
            ctx.parentElement.innerHTML = '<p class="text-gray-500 text-center py-8">Not enough data to show timeline</p>';
            return;
        }
        
        // Group emotions by time intervals (e.g., every 5 entries)
        const interval = Math.max(1, Math.floor(emotionHistory.length / 10));
        const labels = [];
        const emotionData = {
            happy: [],
            sad: [],
            angry: [],
            neutral: [],
            surprised: []
        };
        
        for (let i = 0; i < emotionHistory.length; i += interval) {
            const chunk = emotionHistory.slice(i, i + interval);
            const emotionCounts = {};
            
            // Count emotions in this chunk
            chunk.forEach(entry => {
                emotionCounts[entry.emotion] = (emotionCounts[entry.emotion] || 0) + 1;
            });
            
            // Add data points for each emotion
            Object.keys(emotionData).forEach(emotion => {
                const count = emotionCounts[emotion] || 0;
                const percentage = (count / chunk.length) * 100;
                emotionData[emotion].push(percentage);
            });
            
            // Add label (time or sequence number)
            labels.push(`T${i+1}-${Math.min(i+interval, emotionHistory.length)}`);
        }
        
        // Create dataset for each emotion
        const datasets = Object.entries(emotionData).map(([emotion, data]) => ({
            label: this.capitalizeFirstLetter(emotion),
            data: data,
            borderColor: this.getEmotionColor(emotion),
            backgroundColor: this.addAlpha(this.getEmotionColor(emotion), 0.1),
            borderWidth: 2,
            pointRadius: 3,
            tension: 0.3,
            fill: true
        }));
        
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Percentage (%)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Time Intervals'
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${Math.round(context.raw)}%`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Helper functions
    capitalizeFirstLetter(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }

    getEmotionColor(emotion) {
        const colors = {
            'happy': '#FFC107',
            'sad': '#2196F3',
            'angry': '#F44336',
            'neutral': '#9E9E9E',
            'surprised': '#E91E63',
            'fearful': '#9C27B0',
            'disgusted': '#4CAF50'
        };
        return colors[emotion] || '#000000';
    }

    addAlpha(color, opacity) {
        // Add alpha channel to hex color
        const _opacity = Math.round(Math.min(Math.max(opacity, 0), 1) * 255);
        return color + _opacity.toString(16).toUpperCase();
    }

    getTrendIcon(trend) {
        const icons = {
            'improving': '📈',
            'declining': '📉',
            'stable': '➡️'
        };
        return icons[trend] || '';
    }

    formatSentimentTrend(trend) {
        const labels = {
            'improving': 'Improving',
            'declining': 'Declining',
            'stable': 'Stable'
        };
        return labels[trend] || 'Unknown';
    }
}

// Initialize dashboard when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.dashboard = new Dashboard();
});
