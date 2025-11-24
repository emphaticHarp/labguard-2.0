// LabGuard+ - Fresh JavaScript Implementation

// Global Variables
let currentUser = null;
let sensorData = {
    temperature: 25,
    humidity: 60,
    gasLevel: 50,
    flameDetected: false,
    motionDetected: false,
    lastMotion: null
};

let deviceStates = {
    exhaustFan: false,
    buzzer: false,
    alarm: false,
    emergencyLights: false
};

let activityLogs = [];
let classTimetable = {
    monday: {},
    tuesday: {},
    wednesday: {},
    thursday: {},
    friday: {}
};

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    console.log('LabGuard+ Initializing...');
    
    // Initialize all components
    initializeVideoRotation();
    initializeLogin();
    initializeNavigation();
    initializeSensors();
    initializeControls();
    initializeTimetable();
    initializeSettings();
    loadStoredData();
    
    console.log('LabGuard+ Initialized Successfully!');
});

// Video Background Rotation
function initializeVideoRotation() {
    const videos = document.querySelectorAll('.bg-video');
    let currentVideo = 0;
    
    // Set first video as active
    if (videos.length > 0) {
        videos[0].classList.add('active');
    }
    
    // Rotate videos every 8 seconds
    setInterval(() => {
        videos[currentVideo].classList.remove('active');
        currentVideo = (currentVideo + 1) % videos.length;
        videos[currentVideo].classList.add('active');
    }, 8000);
}

// Login System
function initializeLogin() {
    const loginForm = document.getElementById('loginForm');
    const loginModal = document.getElementById('loginModal');
    const app = document.getElementById('app');
    const redirectPopup = document.getElementById('redirectPopup');
    const redirectOkBtn = document.getElementById('redirectOkBtn');

    // Check if user is already logged in
    const storedUser = localStorage.getItem('labguard_user');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        showApp();
        return;
    }

    // Login form submission (guarded)
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const usernameEl = document.getElementById('username');
            const passwordEl = document.getElementById('password');
            const rememberEl = document.getElementById('rememberMe');
            const username = usernameEl ? usernameEl.value : '';
            const password = passwordEl ? passwordEl.value : '';
            const rememberMe = rememberEl ? rememberEl.checked : false;

            // Simple authentication (in real app, this would be server-side)
            if (username === 'admin' && password === 'admin123') {
                currentUser = {
                    username: username,
                    role: 'admin',
                    loginTime: new Date().toISOString()
                };

                if (rememberMe) {
                    localStorage.setItem('labguard_user', JSON.stringify(currentUser));
                }

                // Show redirect popup
                showRedirectPopup();
            } else {
                showToast('Invalid credentials', 'Please check your username and password', 'danger');
            }
        });
    }

    // Redirect popup handler (guarded)
    if (redirectOkBtn) {
        redirectOkBtn.addEventListener('click', function() {
            hideRedirectPopup();
            showApp();
        });
    }
}

function showRedirectPopup() {
    const redirectPopup = document.getElementById('redirectPopup');
    if (redirectPopup) redirectPopup.classList.remove('hidden');
}

function hideRedirectPopup() {
    const redirectPopup = document.getElementById('redirectPopup');
    if (redirectPopup) redirectPopup.classList.add('hidden');
}

function showApp() {
    const loginModal = document.getElementById('loginModal');
    const app = document.getElementById('app');
    const userName = document.getElementById('userName');

    if (loginModal) loginModal.classList.add('hidden');
    if (app) app.classList.remove('hidden');

    if (currentUser && userName) {
        userName.textContent = currentUser.username;
    }

    // Start sensor simulation (only if sensors exist)
    startSensorSimulation();
}

// Navigation System
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const contentSections = document.querySelectorAll('.content-section');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // Navigation click handlers
    if (navItems && navItems.length > 0) {
        navItems.forEach(item => {
            item.addEventListener('click', function() {
                const section = this.getAttribute('data-section');

                // Update active nav item
                navItems.forEach(nav => nav.classList.remove('active'));
                this.classList.add('active');

                // Show corresponding section (guarded)
                contentSections.forEach(s => s.classList.remove('active'));
                const target = document.getElementById(section);
                if (target) target.classList.add('active');
            });
        });
    }
    
    // Logout handler (guarded)
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to logout?')) {
                currentUser = null;
                localStorage.removeItem('labguard_user');

                const loginModal = document.getElementById('loginModal');
                const app = document.getElementById('app');

                if (app) app.classList.add('hidden');
                if (loginModal) loginModal.classList.remove('hidden');

                // Reset form if present
                const lf = document.getElementById('loginForm');
                if (lf) lf.reset();

                showToast('Logged out successfully', 'You have been logged out', 'success');
            }
        });
    }
}

// Sensor System
function initializeSensors() {
    updateSensorDisplay();
}

function startSensorSimulation() {
    // Update sensor data every 3 seconds
    setInterval(() => {
        updateSensorData();
        updateSensorDisplay();
        checkAlerts();
    }, 3000);
    
    // Random alerts every 15-30 seconds
    setInterval(() => {
        triggerRandomAlert();
    }, Math.random() * 15000 + 15000);
}

function updateSensorData() {
    // Simulate realistic sensor readings
    sensorData.temperature = Math.round((Math.random() * 15 + 20) * 10) / 10; // 20-35°C
    sensorData.humidity = Math.round(Math.random() * 40 + 40); // 40-80%
    sensorData.gasLevel = Math.round(Math.random() * 200 + 20); // 20-220 PPM
    
    // Random events
    if (Math.random() < 0.1) { // 10% chance
        sensorData.flameDetected = true;
    } else {
        sensorData.flameDetected = false;
    }
    
    if (Math.random() < 0.15) { // 15% chance
        sensorData.motionDetected = true;
        sensorData.lastMotion = new Date().toLocaleTimeString();
    } else {
        sensorData.motionDetected = false;
    }
}

function updateSensorDisplay() {
    // Temperature & Humidity (guarded)
    const tempEl = document.getElementById('temperature');
    if (tempEl) tempEl.textContent = sensorData.temperature + '°C';

    const humEl = document.getElementById('humidity');
    if (humEl) humEl.textContent = sensorData.humidity + '%';

    // Gas Level
    const gasEl = document.getElementById('gasLevel');
    if (gasEl) gasEl.textContent = sensorData.gasLevel + ' PPM';

    const gasStatusEl = document.getElementById('gasStatus');
    if (gasStatusEl) gasStatusEl.textContent = sensorData.gasLevel > 100 ? 'Warning' : 'Safe';

    // Flame Detection
    const flameEl = document.getElementById('flameStatus');
    if (flameEl) flameEl.textContent = sensorData.flameDetected ? 'Fire Detected!' : 'No Fire';

    const fireRiskEl = document.getElementById('fireRisk');
    if (fireRiskEl) fireRiskEl.textContent = sensorData.flameDetected ? 'High' : 'Low';

    // Motion Detection
    const motionEl = document.getElementById('motionStatus');
    if (motionEl) motionEl.textContent = sensorData.motionDetected ? 'Motion Detected' : 'No Motion';

    const lastMotionEl = document.getElementById('lastMotion');
    if (lastMotionEl) lastMotionEl.textContent = sensorData.lastMotion || '--';

    // Update status indicators
    updateStatusIndicators();
}

function updateStatusIndicators() {
    const tempStatus = document.getElementById('tempStatus');
    const gasIndicator = document.getElementById('gasIndicator');
    const flameIndicator = document.getElementById('flameIndicator');
    const motionIndicator = document.getElementById('motionIndicator');

    // Temperature status
    if (tempStatus) {
        if (sensorData.temperature > 30) {
            tempStatus.className = 'status-indicator danger';
        } else if (sensorData.temperature > 25) {
            tempStatus.className = 'status-indicator warning';
        } else {
            tempStatus.className = 'status-indicator';
        }
    }

    // Gas status
    if (gasIndicator) {
        if (sensorData.gasLevel > 150) {
            gasIndicator.className = 'status-indicator danger';
        } else if (sensorData.gasLevel > 100) {
            gasIndicator.className = 'status-indicator warning';
        } else {
            gasIndicator.className = 'status-indicator';
        }
    }

    // Flame status
    if (flameIndicator) flameIndicator.className = sensorData.flameDetected ? 'status-indicator danger' : 'status-indicator';

    // Motion status
    if (motionIndicator) motionIndicator.className = sensorData.motionDetected ? 'status-indicator warning' : 'status-indicator';
}

function checkAlerts() {
    const alertsPanel = document.getElementById('alertsPanel');
    
    // Clear existing alerts (guarded)
    if (alertsPanel) alertsPanel.innerHTML = '';
    
    // Check for dangerous conditions
    if (sensorData.temperature > 35) {
        showAlert('High Temperature Alert', `Temperature is ${sensorData.temperature}°C - Above safe threshold!`, 'danger');
    }
    
    if (sensorData.gasLevel > 150) {
        showAlert('Gas Leak Alert', `Gas level is ${sensorData.gasLevel} PPM - Immediate action required!`, 'danger');
    }
    
    if (sensorData.flameDetected) {
        showAlert('Fire Alert', 'Fire detected in the laboratory!', 'danger');
    }
    
    if (sensorData.motionDetected) {
        showAlert('Motion Alert', 'Unauthorized motion detected in the lab', 'warning');
    }
}

function triggerRandomAlert() {
    const alerts = [
        { title: 'System Check', message: 'All systems operating normally', type: 'success' },
        { title: 'Maintenance Due', message: 'Scheduled maintenance in 2 hours', type: 'warning' },
        { title: 'Network Status', message: 'All sensors connected and responding', type: 'success' }
    ];
    
    const randomAlert = alerts[Math.floor(Math.random() * alerts.length)];
    showAlert(randomAlert.title, randomAlert.message, randomAlert.type);
}

function showAlert(title, message, type) {
    const alertsPanel = document.getElementById('alertsPanel');
    
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;
    alert.innerHTML = `
        <i class="fas fa-${getAlertIcon(type)}"></i>
        <div class="alert-content">
            <div class="alert-title">${title}</div>
            <div class="alert-message">${message}</div>
        </div>
        <button class="alert-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    alertsPanel.appendChild(alert);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alert.parentElement) {
            alert.remove();
        }
    }, 5000);
}

function getAlertIcon(type) {
    const icons = {
        success: 'check-circle',
        warning: 'exclamation-triangle',
        danger: 'exclamation-circle'
    };
    return icons[type] || 'info-circle';
}

// Control System
function initializeControls() {
    const controls = ['exhaustFan', 'buzzer', 'alarm', 'emergencyLights'];
    
    controls.forEach(control => {
        const checkbox = document.getElementById(control);
        const statusText = document.getElementById(control.replace(/([A-Z])/g, '$1').toLowerCase() + 'Status');
        
        checkbox.addEventListener('change', function() {
            deviceStates[control] = this.checked;
            statusText.textContent = this.checked ? 'ON' : 'OFF';
            
            // Log the action
            logActivity(`${control.replace(/([A-Z])/g, ' $1')} turned ${this.checked ? 'ON' : 'OFF'}`, 'info');
            
            // Simulate ESP32 command
            sendCommandToESP32(control, this.checked);
        });
    });
}

function sendCommandToESP32(device, state) {
    // Simulate sending command to ESP32
    console.log(`Sending command to ESP32: ${device} = ${state}`);
    
    // In real implementation, this would send HTTP request to ESP32
    // fetch(`http://esp32-ip/control/${device}`, {
    //     method: 'POST',
    //     body: JSON.stringify({ state: state })
    // });
}

// Activity Log System
function logActivity(message, type = 'info') {
    const log = {
        id: Date.now(),
        timestamp: new Date().toLocaleString(),
        message: message,
        type: type
    };
    
    activityLogs.unshift(log);
    
    // Keep only last 100 logs
    if (activityLogs.length > 100) {
        activityLogs = activityLogs.slice(0, 100);
    }
    
    // Save to localStorage
    localStorage.setItem('labguard_logs', JSON.stringify(activityLogs));
    
    // Update display
    updateLogsDisplay();
}

function updateLogsDisplay() {
    const logsContainer = document.getElementById('activityLogs');
    
    if (activityLogs.length === 0) {
        logsContainer.innerHTML = '<div class="no-logs">No activity logs yet</div>';
        return;
    }
    
    logsContainer.innerHTML = activityLogs.map(log => `
        <div class="log-entry">
            <div class="log-icon ${log.type}">
                <i class="fas fa-${getLogIcon(log.type)}"></i>
            </div>
            <div class="log-content">
                <div class="log-title">${log.message}</div>
                <div class="log-message">${log.timestamp}</div>
            </div>
        </div>
    `).join('');
}

function getLogIcon(type) {
    const icons = {
        info: 'info-circle',
        success: 'check-circle',
        warning: 'exclamation-triangle',
        danger: 'exclamation-circle'
    };
    return icons[type] || 'info-circle';
}

// Timetable System
function initializeTimetable() {
    const addClassBtn = document.getElementById('addClassBtn');
    const addClassModal = document.getElementById('addClassModal');
    const closeClassModal = document.getElementById('closeClassModal');
    const cancelClassBtn = document.getElementById('cancelClassBtn');
    const addClassForm = document.getElementById('addClassForm');
    
    // Add class button
    addClassBtn.addEventListener('click', function() {
        addClassModal.classList.remove('hidden');
    });
    
    // Close modal buttons
    closeClassModal.addEventListener('click', closeClassModalHandler);
    cancelClassBtn.addEventListener('click', closeClassModalHandler);
    
    // Add class form
    addClassForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const className = document.getElementById('className').value;
        const classTeacher = document.getElementById('classTeacher').value;
        const classDay = document.getElementById('classDay').value;
        const classTime = document.getElementById('classTime').value;
        
        // Add to timetable
        if (!classTimetable[classDay]) {
            classTimetable[classDay] = {};
        }
        
        classTimetable[classDay][classTime] = {
            name: className,
            teacher: classTeacher
        };
        
        // Save to localStorage
        localStorage.setItem('labguard_timetable', JSON.stringify(classTimetable));
        
        // Update display
        updateTimetableDisplay();
        
        // Close modal
        closeClassModalHandler();
        
        // Reset form
        addClassForm.reset();
        
        // Log activity
        logActivity(`Added class: ${className} by ${classTeacher} on ${classDay} at ${classTime}`, 'success');
        
        showToast('Class Added', 'New class has been added to the timetable', 'success');
    });
    
    // Update timetable display
    updateTimetableDisplay();
}

function closeClassModalHandler() {
    const addClassModal = document.getElementById('addClassModal');
    addClassModal.classList.add('hidden');
}

function updateTimetableDisplay() {
    const daySchedules = document.querySelectorAll('.day-schedule');
    
    daySchedules.forEach(schedule => {
        const day = schedule.getAttribute('data-day');
        schedule.innerHTML = '';
        
        if (classTimetable[day]) {
            Object.entries(classTimetable[day]).forEach(([time, classInfo]) => {
                const classSlot = document.createElement('div');
                classSlot.className = 'class-slot';
                classSlot.setAttribute('data-time', time);
                classSlot.innerHTML = `
                    <span class="class-name">${classInfo.name}</span>
                    <span class="class-teacher">${classInfo.teacher}</span>
                `;
                
                // Add click to remove functionality
                classSlot.addEventListener('click', function() {
                    if (confirm(`Remove ${classInfo.name} class?`)) {
                        delete classTimetable[day][time];
                        localStorage.setItem('labguard_timetable', JSON.stringify(classTimetable));
                        updateTimetableDisplay();
                        logActivity(`Removed class: ${classInfo.name} from ${day} at ${time}`, 'warning');
                    }
                });
                
                schedule.appendChild(classSlot);
            });
        }
    });
}

// Settings System
function initializeSettings() {
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');
    const clearLogsBtn = document.getElementById('clearLogsBtn');
    const exportLogsBtn = document.getElementById('exportLogsBtn');
    
    // Save settings
    saveSettingsBtn.addEventListener('click', function() {
        const settings = {
            maxTemp: document.getElementById('maxTemp').value,
            maxHumidity: document.getElementById('maxHumidity').value,
            gasThreshold: document.getElementById('gasThreshold').value
        };
        
        localStorage.setItem('labguard_settings', JSON.stringify(settings));
        showToast('Settings Saved', 'Your settings have been saved successfully', 'success');
        logActivity('Settings updated', 'info');
    });
    
    // Clear logs
    clearLogsBtn.addEventListener('click', function() {
        if (confirm('Are you sure you want to clear all activity logs?')) {
            activityLogs = [];
            localStorage.removeItem('labguard_logs');
            updateLogsDisplay();
            showToast('Logs Cleared', 'All activity logs have been cleared', 'success');
        }
    });
    
    // Export logs
    exportLogsBtn.addEventListener('click', function() {
        if (activityLogs.length === 0) {
            showToast('No Logs', 'There are no logs to export', 'warning');
            return;
        }
        
        const logData = activityLogs.map(log => 
            `${log.timestamp} - ${log.message}`
        ).join('\n');
        
        const blob = new Blob([logData], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `labguard-logs-${new Date().toISOString().split('T')[0]}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        
        showToast('Logs Exported', 'Activity logs have been exported', 'success');
    });
    
    // Load settings
    loadSettings();
    
    // Update system uptime
    updateSystemUptime();
    setInterval(updateSystemUptime, 1000);
}

function loadSettings() {
    const storedSettings = localStorage.getItem('labguard_settings');
    if (storedSettings) {
        const settings = JSON.parse(storedSettings);
        document.getElementById('maxTemp').value = settings.maxTemp || 35;
        document.getElementById('maxHumidity').value = settings.maxHumidity || 80;
        document.getElementById('gasThreshold').value = settings.gasThreshold || 100;
    }
}

function updateSystemUptime() {
    const uptimeElement = document.getElementById('systemUptime');
    if (uptimeElement && currentUser) {
        const loginTime = new Date(currentUser.loginTime);
        const now = new Date();
        const diff = now - loginTime;
        
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        uptimeElement.textContent = `${hours}h ${minutes}m ${seconds}s`;
    }
}

// Toast Notification System
function showToast(title, message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas fa-${getAlertIcon(type)}"></i>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 4000);
}

// Data Persistence
function loadStoredData() {
    // Load activity logs
    const storedLogs = localStorage.getItem('labguard_logs');
    if (storedLogs) {
        activityLogs = JSON.parse(storedLogs);
        updateLogsDisplay();
    }
    
    // Load timetable
    const storedTimetable = localStorage.getItem('labguard_timetable');
    if (storedTimetable) {
        classTimetable = JSON.parse(storedTimetable);
        updateTimetableDisplay();
    }
    
    // Load device states
    const storedStates = localStorage.getItem('labguard_states');
    if (storedStates) {
        deviceStates = JSON.parse(storedStates);
        updateDeviceStates();
    }
}

function updateDeviceStates() {
    Object.entries(deviceStates).forEach(([device, state]) => {
        const checkbox = document.getElementById(device);
        const statusText = document.getElementById(device.replace(/([A-Z])/g, '$1').toLowerCase() + 'Status');
        
        if (checkbox) {
            checkbox.checked = state;
            statusText.textContent = state ? 'ON' : 'OFF';
        }
    });
}

// Save device states periodically
setInterval(() => {
    if (currentUser) {
        localStorage.setItem('labguard_states', JSON.stringify(deviceStates));
    }
}, 5000);

// Initialize welcome message
setTimeout(() => {
    if (currentUser) {
        showToast('Welcome to LabGuard+', 'IoT Lab Safety System is now active', 'success');
        logActivity('System initialized and ready', 'success');
    }
}, 1000);
