// LabGuard 2.0 Charts and Data Visualization
class LabGuardCharts {
    constructor() {
        this.charts = {};
        this.networkStatus = 'excellent';
        this.init();
    }

    // Read CSS variables to make charts theme-aware
    getThemeColors() {
        const s = getComputedStyle(document.documentElement);
        const primary = s.getPropertyValue('--primary').trim() || '#2563eb';
        const success = s.getPropertyValue('--success').trim() || '#10b981';
        const warning = s.getPropertyValue('--warning').trim() || '#f59e0b';
        const danger = s.getPropertyValue('--danger').trim() || '#ef4444';
        const accent = s.getPropertyValue('--accent').trim() || '#7c3aed';
        const fg = s.getPropertyValue('--text-primary').trim() || '#1e293b';
        return { primary, success, warning, danger, accent, fg };
    }

    init() {
        this.initNetworkMonitoring();
        this.initCharts();
        this.startDataSimulation();
    }

    // Network Status Monitoring
    initNetworkMonitoring() {
        this.updateNetworkStatus();
        setInterval(() => {
            this.simulateNetworkStatus();
        }, 10000); // Check every 10 seconds
    }

    simulateNetworkStatus() {
        const statuses = ['excellent', 'good', 'weak'];
        const weights = [0.7, 0.2, 0.1]; // 70% excellent, 20% good, 10% weak
        
        const random = Math.random();
        let cumulativeWeight = 0;
        
        for (let i = 0; i < statuses.length; i++) {
            cumulativeWeight += weights[i];
            if (random <= cumulativeWeight) {
                this.networkStatus = statuses[i];
                break;
            }
        }
        
        this.updateNetworkStatus();
    }

    updateNetworkStatus() {
        const loaderElement = document.getElementById('networkLoader');
        const textElement = document.getElementById('networkText');
        
        if (!loaderElement || !textElement) return;

        // Remove all status classes
        loaderElement.className = 'network-loader';
        
        // Add current status class
        loaderElement.classList.add(this.networkStatus);
        
        // Update text
        const statusTexts = {
            excellent: 'System Online',
            good: 'System Online',
            weak: 'Connection Issues',
            offline: 'System Offline'
        };
        
        textElement.textContent = statusTexts[this.networkStatus];
    }

    // Initialize all charts
    initCharts() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.createAllCharts();
            });
        } else {
            this.createAllCharts();
        }
    }

    createAllCharts() {
        // Temperature & Humidity Chart
        this.createTempHumidityChart();
        
        // Gas Levels Chart
        this.createGasLevelsChart();
        
        // Usage Statistics Chart
        this.createUsageChart();
        
        // Environmental Trends Chart
        this.createEnvironmentalTrendsChart();
        
        // Sensor Performance Chart
        this.createSensorPerformanceChart();
        
        // Alert Pattern Chart
        this.createAlertPatternChart();
        
        // Energy Consumption Chart
        this.createEnergyChart();
    }

    createTempHumidityChart() {
        const canvas = document.getElementById('tempHumidityChart');
        const placeholder = document.getElementById('tempHumidityPlaceholder');
        
        if (!canvas) return;

        // Hide placeholder and show canvas
        if (placeholder) placeholder.style.display = 'none';
        canvas.style.display = 'block';

        const ctx = canvas.getContext('2d');
        // helper to convert hex color to rgba string
        function hexToRgba(hex, alpha) {
            if (!hex) return `rgba(0,0,0,${alpha})`;
            const h = hex.replace('#','').trim();
            const bigint = parseInt(h.length === 3 ? h.split('').map(c=>c+ c).join('') : h, 16);
            const r = (bigint >> 16) & 255;
            const g = (bigint >> 8) & 255;
            const b = bigint & 255;
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }
        
        const theme = this.getThemeColors();
        this.charts.tempHumidity = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.generateTimeLabels(24),
                datasets: [{
                    label: 'Temperature (°C)',
                    data: this.generateTempData(24),
                    borderColor: theme.danger,
                    backgroundColor: hexToRgba(theme.danger, 0.12),
                    tension: 0.4,
                    yAxisID: 'y'
                }, {
                    label: 'Humidity (%)',
                    data: this.generateHumidityData(24),
                    borderColor: theme.primary,
                    backgroundColor: hexToRgba(theme.primary, 0.1),
                    tension: 0.4,
                    yAxisID: 'y1'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Time'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Temperature (°C)'
                        },
                        min: 15,
                        max: 35
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Humidity (%)'
                        },
                        min: 30,
                        max: 80,
                        grid: {
                            drawOnChartArea: false,
                        },
                    }
                }
            }
        });
    }

    createGasLevelsChart() {
        const canvas = document.getElementById('gasLevelsChart');
        const placeholder = document.getElementById('gasLevelsPlaceholder');
        
        if (!canvas) return;

        if (placeholder) placeholder.style.display = 'none';
        canvas.style.display = 'block';

        const ctx = canvas.getContext('2d');
        
        const theme2 = this.getThemeColors();
        this.charts.gasLevels = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.generateTimeLabels(24),
                datasets: [{
                    label: 'CO2 (ppm)',
                    data: this.generateGasData(24, 400, 1000),
                    borderColor: theme2.success,
                    backgroundColor: hexToRgba(theme2.success, 0.12),
                    tension: 0.4
                }, {
                    label: 'CO (ppm)',
                    data: this.generateGasData(24, 0, 50),
                    borderColor: theme2.warning,
                    backgroundColor: hexToRgba(theme2.warning, 0.12),
                    tension: 0.4
                }, {
                    label: 'NH3 (ppm)',
                    data: this.generateGasData(24, 0, 25),
                    borderColor: theme2.accent,
                    backgroundColor: hexToRgba(theme2.accent, 0.12),
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Time'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Concentration (ppm)'
                        },
                        min: 0
                    }
                }
            }
        });
    }

    createUsageChart() {
        const canvas = document.getElementById('usageChart');
        const placeholder = document.getElementById('usagePlaceholder');
        
        if (!canvas) return;

        if (placeholder) placeholder.style.display = 'none';
        canvas.style.display = 'block';

        const ctx = canvas.getContext('2d');
        
        const theme3 = this.getThemeColors();
        this.charts.usage = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Students', 'Faculty', 'Staff', 'Visitors'],
                datasets: [{
                    data: [65, 20, 10, 5],
                    backgroundColor: [
                        theme3.primary,
                        theme3.success,
                        theme3.warning,
                        theme3.danger
                    ],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                    }
                }
            }
        });
    }

    createEnvironmentalTrendsChart() {
        const canvas = document.getElementById('environmentalTrendsChart');
        const placeholder = document.getElementById('environmentalPlaceholder');
        
        if (!canvas) return;

        if (placeholder) placeholder.style.display = 'none';
        canvas.style.display = 'block';

        const ctx = canvas.getContext('2d');
        
        this.charts.environmental = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Avg Temperature',
                    data: [22, 24, 23, 25, 26, 24, 23],
                    backgroundColor: 'rgba(239, 68, 68, 0.8)',
                    borderColor: '#ef4444',
                    borderWidth: 1
                }, {
                    label: 'Avg Humidity',
                    data: [45, 50, 48, 52, 55, 49, 47],
                    backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    borderColor: '#3b82f6',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createSensorPerformanceChart() {
        const canvas = document.getElementById('sensorPerformanceChart');
        const placeholder = document.getElementById('sensorPerformancePlaceholder');
        
        if (!canvas) return;

        if (placeholder) placeholder.style.display = 'none';
        canvas.style.display = 'block';

        const ctx = canvas.getContext('2d');
        
        this.charts.sensorPerformance = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Temperature', 'Humidity', 'CO2', 'CO', 'NH3', 'Motion', 'Fire'],
                datasets: [{
                    label: 'Performance Score',
                    data: [95, 92, 88, 90, 85, 98, 100],
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    borderColor: '#3b82f6',
                    borderWidth: 2,
                    pointBackgroundColor: '#3b82f6',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            stepSize: 20
                        }
                    }
                }
            }
        });
    }

    createAlertPatternChart() {
        const canvas = document.getElementById('alertPatternChart');
        const placeholder = document.getElementById('alertPatternPlaceholder');
        
        if (!canvas) return;

        if (placeholder) placeholder.style.display = 'none';
        canvas.style.display = 'block';

        const ctx = canvas.getContext('2d');
        
        this.charts.alertPattern = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
                datasets: [{
                    label: 'High Priority',
                    data: [0, 1, 3, 2, 4, 1],
                    backgroundColor: '#ef4444',
                    borderColor: '#dc2626',
                    borderWidth: 1
                }, {
                    label: 'Medium Priority',
                    data: [2, 3, 8, 12, 15, 6],
                    backgroundColor: '#f59e0b',
                    borderColor: '#d97706',
                    borderWidth: 1
                }, {
                    label: 'Low Priority',
                    data: [5, 8, 15, 20, 25, 12],
                    backgroundColor: '#10b981',
                    borderColor: '#059669',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    x: {
                        stacked: true,
                        title: {
                            display: true,
                            text: 'Time of Day'
                        }
                    },
                    y: {
                        stacked: true,
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Number of Alerts'
                        }
                    }
                }
            }
        });
    }

    createEnergyChart() {
        const canvas = document.getElementById('energyChart');
        const placeholder = document.getElementById('energyPlaceholder');
        
        if (!canvas) return;

        if (placeholder) placeholder.style.display = 'none';
        canvas.style.display = 'block';

        const ctx = canvas.getContext('2d');
        
        this.charts.energy = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.generateTimeLabels(24),
                datasets: [{
                    label: 'Power Consumption (W)',
                    data: this.generateEnergyData(24),
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Time'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Power (W)'
                        },
                        min: 0,
                        max: 15
                    }
                }
            }
        });
    }

    // Data generation helpers
    generateTimeLabels(hours) {
        const labels = [];
        const now = new Date();
        
        for (let i = hours - 1; i >= 0; i--) {
            const time = new Date(now.getTime() - (i * 60 * 60 * 1000));
            labels.push(time.getHours().toString().padStart(2, '0') + ':00');
        }
        
        return labels;
    }

    generateTempData(points) {
        const data = [];
        let baseTemp = 22;
        
        for (let i = 0; i < points; i++) {
            baseTemp += (Math.random() - 0.5) * 2;
            baseTemp = Math.max(18, Math.min(30, baseTemp));
            data.push(Math.round(baseTemp * 10) / 10);
        }
        
        return data;
    }

    generateHumidityData(points) {
        const data = [];
        let baseHumidity = 50;
        
        for (let i = 0; i < points; i++) {
            baseHumidity += (Math.random() - 0.5) * 5;
            baseHumidity = Math.max(35, Math.min(70, baseHumidity));
            data.push(Math.round(baseHumidity));
        }
        
        return data;
    }

    generateGasData(points, min, max) {
        const data = [];
        let baseValue = (min + max) / 2;
        
        for (let i = 0; i < points; i++) {
            baseValue += (Math.random() - 0.5) * (max - min) * 0.1;
            baseValue = Math.max(min, Math.min(max, baseValue));
            data.push(Math.round(baseValue));
        }
        
        return data;
    }

    generateEnergyData(points) {
        const data = [];
        let baseEnergy = 7;
        
        for (let i = 0; i < points; i++) {
            // Simulate daily energy pattern
            const hour = i;
            let multiplier = 1;
            
            if (hour >= 8 && hour <= 18) {
                multiplier = 1.5; // Higher during work hours
            } else if (hour >= 19 && hour <= 22) {
                multiplier = 1.2; // Medium during evening
            } else {
                multiplier = 0.6; // Lower during night
            }
            
            baseEnergy = 7 * multiplier + (Math.random() - 0.5) * 2;
            data.push(Math.round(baseEnergy * 100) / 100);
        }
        
        return data;
    }

    // Real-time data updates
    startDataSimulation() {
        setInterval(() => {
            this.updateChartData();
        }, 5000); // Update every 5 seconds
    }

    updateChartData() {
        // Only update if network is not weak
        if (this.networkStatus === 'weak') return;

        // Update temperature & humidity chart
        if (this.charts.tempHumidity) {
            const tempChart = this.charts.tempHumidity;
            tempChart.data.labels.shift();
            tempChart.data.labels.push(new Date().getHours().toString().padStart(2, '0') + ':' + 
                                      new Date().getMinutes().toString().padStart(2, '0'));
            
            tempChart.data.datasets[0].data.shift();
            tempChart.data.datasets[0].data.push(20 + Math.random() * 10);
            
            tempChart.data.datasets[1].data.shift();
            tempChart.data.datasets[1].data.push(40 + Math.random() * 20);
            
            tempChart.update('none');
        }

        // Update gas levels chart
        if (this.charts.gasLevels) {
            const gasChart = this.charts.gasLevels;
            gasChart.data.labels.shift();
            gasChart.data.labels.push(new Date().getHours().toString().padStart(2, '0') + ':' + 
                                     new Date().getMinutes().toString().padStart(2, '0'));
            
            gasChart.data.datasets.forEach((dataset, index) => {
                dataset.data.shift();
                if (index === 0) dataset.data.push(400 + Math.random() * 200); // CO2
                if (index === 1) dataset.data.push(Math.random() * 10); // CO
                if (index === 2) dataset.data.push(Math.random() * 5); // NH3
            });
            
            gasChart.update('none');
        }
    }

    // Page loader management
    showPageLoader(text = 'Loading...') {
        const loader = document.getElementById('pageLoader');
        const loaderText = document.querySelector('.page-loader-text');
        
        if (loader) {
            if (loaderText) loaderText.textContent = text;
            loader.classList.remove('hidden');
        }
    }

    hidePageLoader() {
        const loader = document.getElementById('pageLoader');
        if (loader) {
            loader.classList.add('hidden');
        }
    }
}

// Initialize charts when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.labGuardCharts = new LabGuardCharts();
    
    // Hide page loader immediately after initialization
    if (window.labGuardCharts) {
        window.labGuardCharts.hidePageLoader();
    }
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LabGuardCharts;
}
