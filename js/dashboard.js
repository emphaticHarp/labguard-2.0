// LabGuard 2.0 Dashboard JavaScript

// Global Variables
let currentUser = null;
let sensorData = {
    temperature: 25,
    humidity: 60,
    gasLevel: 45,
    flameDetected: false,
    motionDetected: false,
    lastMotion: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
};

let deviceStates = {
    exhaustFan: false,
    buzzer: false,
    alarm: false,
    emergencyLights: false
};

let activityLogs = [];
let systemStartTime = new Date();

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    initializeNavigation();
    initializeSensorData();
    initializeControls();
    initializeUserInterface();
    startRealTimeUpdates();
    
    // Ensure notification system is ready
    setTimeout(() => {
        if (window.notificationManager) {
            console.log('Notification system ready');
        }
    }, 100);
});

// Check Authentication
function checkAuthentication() {
    const storedUser = localStorage.getItem('labguard_user') || sessionStorage.getItem('labguard_user');
    
    if (!storedUser) {
        showToast('Please login to access the dashboard', 'warning');
        window.location.href = 'login.html';
        return;
    }
    
    currentUser = JSON.parse(storedUser);
    updateUserInterface();
    logActivity('User logged in', 'info');
}

// Update User Interface
function updateUserInterface() {
    if (currentUser) {
        const userNameElement = document.querySelector('.user-name');
        if (userNameElement) {
            userNameElement.textContent = currentUser.username;
        }
    }
}

// Navigation System
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.content-section');
    const breadcrumb = document.getElementById('currentSection');
    
    // Navigation setup complete
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const sectionId = this.dataset.section;
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding section
            sections.forEach(section => section.classList.remove('active'));
            const targetSection = document.getElementById(sectionId);
            if (targetSection) {
                targetSection.classList.add('active');
            }
            
            // Update breadcrumb
            if (breadcrumb) {
                breadcrumb.textContent = this.querySelector('span').textContent;
            }
            
            // No delays - instant page switching
            
            logActivity(`Navigated to ${this.querySelector('span').textContent}`, 'info');
        });
    });
    
    // Logout functionality
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('Are you sure you want to logout?')) {
                localStorage.removeItem('labguard_user');
                sessionStorage.removeItem('labguard_user');
                showToast('Logged out successfully', 'success');
                window.location.href = 'login.html';
            }
        });
    }
}

// Initialize Sensor Data Display
function initializeSensorData() {
    updateSensorDisplay();
    updateGasLevelBar();
    updateSystemStatus();
}

// Update Sensor Display
function updateSensorDisplay() {
    // Temperature and Humidity (guarded)
    const tempEl = document.getElementById('temperature');
    if (tempEl) tempEl.textContent = `${sensorData.temperature}°C`;

    const humEl = document.getElementById('humidity');
    if (humEl) humEl.textContent = `${sensorData.humidity}%`;

    // Gas Level
    const gasEl = document.getElementById('gasLevel');
    if (gasEl) gasEl.textContent = sensorData.gasLevel;
    updateGasStatus();

    // Fire Status
    updateFireStatus();

    // Motion Status
    updateMotionStatus();

    // Update status indicators
    updateStatusIndicators();
}

// Update Gas Level Bar
function updateGasLevelBar() {
    const gasProgress = document.getElementById('gasProgress');
    if (!gasProgress) return;
    const percentage = Math.min((sensorData.gasLevel / 500) * 100, 100);
    gasProgress.style.width = `${percentage}%`;

    // Change color based on level
    if (percentage > 80) {
        gasProgress.style.background = 'var(--gradient-danger)';
    } else if (percentage > 60) {
        gasProgress.style.background = 'var(--gradient-warning)';
    } else {
        gasProgress.style.background = 'var(--gradient-success)';
    }
}

// Update Gas Status
function updateGasStatus() {
    const gasStatus = document.getElementById('gasStatus');
    if (!gasStatus) return;
    if (sensorData.gasLevel > 400) {
        gasStatus.textContent = 'Dangerous Level';
        gasStatus.style.color = 'var(--danger)';
    } else if (sensorData.gasLevel > 200) {
        gasStatus.textContent = 'Warning Level';
        gasStatus.style.color = 'var(--warning)';
    } else {
        gasStatus.textContent = 'Safe Level';
        gasStatus.style.color = 'var(--success)';
    }
}

// Update Fire Status
function updateFireStatus() {
    const fireDisplay = document.getElementById('fireDisplay');
    const fireRisk = document.getElementById('fireRisk');
    if (!fireDisplay || !fireRisk) return;

    if (sensorData.flameDetected) {
        fireDisplay.innerHTML = '<i class="fas fa-fire"></i><span>Fire Detected!</span>';
        fireDisplay.style.color = 'var(--danger)';
        fireRisk.textContent = 'High';
        fireRisk.style.color = 'var(--danger)';
    } else {
        fireDisplay.innerHTML = '<i class="fas fa-shield-alt"></i><span>No Fire Detected</span>';
        fireDisplay.style.color = 'var(--success)';
        fireRisk.textContent = 'Low';
        fireRisk.style.color = 'var(--success)';
    }
}

// Update Motion Status
function updateMotionStatus() {
    const motionIndicator = document.getElementById('motionIndicator');
    const lastMotion = document.getElementById('lastMotion');
    if (!motionIndicator || !lastMotion) return;

    if (sensorData.motionDetected) {
        motionIndicator.innerHTML = '<i class="fas fa-running"></i><span>Motion Detected</span>';
        motionIndicator.style.color = 'var(--warning)';
        lastMotion.textContent = 'Now';
    } else {
        motionIndicator.innerHTML = '<i class="fas fa-user-slash"></i><span>No Motion</span>';
        motionIndicator.style.color = 'var(--text-muted)';

        if (sensorData.lastMotion && sensorData.lastMotion.getTime) {
            const timeDiff = Date.now() - sensorData.lastMotion.getTime();
            const hours = Math.floor(timeDiff / (1000 * 60 * 60));
            const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));

            if (hours > 0) {
                lastMotion.textContent = `${hours}h ${minutes}m ago`;
            } else {
                lastMotion.textContent = `${minutes}m ago`;
            }
        }
    }
}

// Update Status Indicators
function updateStatusIndicators() {
    // Temperature status
    const tempStatus = document.querySelector('.temperature-card .status-indicator');
    if (!tempStatus) return;
    if (sensorData.temperature > 35 || sensorData.humidity > 80) {
        tempStatus.textContent = 'Warning';
        tempStatus.style.color = 'var(--warning)';
        tempStatus.style.background = 'rgba(245, 158, 11, 0.1)';
    } else {
        tempStatus.textContent = 'Normal';
        tempStatus.style.color = 'var(--success)';
        tempStatus.style.background = 'rgba(16, 185, 129, 0.1)';
    }
}

// Initialize Controls
function initializeControls() {
    const controls = ['exhaustFan', 'buzzer', 'alarm', 'emergencyLights'];
    
    controls.forEach(controlId => {
        const toggle = document.getElementById(controlId);
        if (!toggle) return;
        toggle.checked = deviceStates[controlId];

        toggle.addEventListener('change', function() {
            deviceStates[controlId] = this.checked;
            const status = this.checked ? 'ON' : 'OFF';
            const deviceName = controlId.replace(/([A-Z])/g, ' $1').toLowerCase();

            showToast(`${deviceName} turned ${status}`, 'success');
            logActivity(`${deviceName} ${status}`, 'device');

            // Simulate device response delay
            setTimeout(() => {
                console.log(`${controlId} is now ${status}`);
            }, 500);
        });
    });
}

// System Status Updates
function updateSystemStatus() {
    // Update uptime
    const uptimeElement = document.getElementById('systemUptimeDetail');
    const uptime = Date.now() - systemStartTime.getTime();
    const hours = Math.floor(uptime / (1000 * 60 * 60));
    const minutes = Math.floor((uptime % (1000 * 60 * 60)) / (1000 * 60));

    if (uptimeElement) uptimeElement.textContent = `${hours}h ${minutes}m`;

    // Update active alerts count
    let alertCount = 0;
    if (sensorData.temperature > 35) alertCount++;
    if (sensorData.humidity > 80) alertCount++;
    if (sensorData.gasLevel > 200) alertCount++;
    if (sensorData.flameDetected) alertCount++;

    const activeAlertsEl = document.getElementById('activeAlerts');
    if (activeAlertsEl) activeAlertsEl.textContent = alertCount;
}

// Real-time Updates
function startRealTimeUpdates() {
    // Simulate sensor data updates
    setInterval(() => {
        // Simulate temperature fluctuations
        sensorData.temperature += (Math.random() - 0.5) * 2;
        sensorData.temperature = Math.max(20, Math.min(40, sensorData.temperature));
        
        // Simulate humidity changes
        sensorData.humidity += (Math.random() - 0.5) * 5;
        sensorData.humidity = Math.max(30, Math.min(90, sensorData.humidity));
        
        // Simulate gas level changes
        sensorData.gasLevel += (Math.random() - 0.5) * 10;
        sensorData.gasLevel = Math.max(0, Math.min(500, sensorData.gasLevel));
        
        // Random motion detection
        if (Math.random() < 0.1) { // 10% chance
            sensorData.motionDetected = true;
            sensorData.lastMotion = new Date();
            setTimeout(() => {
                sensorData.motionDetected = false;
            }, 5000);
        }
        
        updateSensorDisplay();
        updateGasLevelBar();
        updateSystemStatus();
        checkForAlerts(); // Check for alert conditions
    }, 3000);
    
    // Update system uptime every minute
    setInterval(() => {
        updateSystemStatus();
    }, 60000);
}

// Function to check for alert conditions
function checkForAlerts() {
    // Check for temperature alert
    if (sensorData.temperature > 35 && window.notificationManager) {
        window.notificationManager.addNotification('alert', 'High Temperature Alert', 
            `Temperature has reached ${sensorData.temperature}°C. Immediate cooling required.`, 'high');
    }
    
    // Check for gas level alert
    if (sensorData.gasLevel > 80 && window.notificationManager) {
        window.notificationManager.addNotification('alert', 'Dangerous Gas Levels', 
            `Gas concentration at ${sensorData.gasLevel}%. Evacuation may be required.`, 'high');
    }
    
    // Check for humidity alert
    if (sensorData.humidity > 75 && window.notificationManager) {
        window.notificationManager.addNotification('warning', 'High Humidity Warning', 
            `Humidity levels at ${sensorData.humidity}%. Equipment may be affected.`, 'medium');
    }
    
    // Check for fire detection
    if (sensorData.flameDetected && window.notificationManager) {
        window.notificationManager.addNotification('alert', 'FIRE DETECTED!', 
            'Fire or smoke detected in the laboratory. Emergency protocols activated.', 'high');
    }
}

function logActivity(message, type = 'info') {
    const timestamp = new Date().toLocaleString();
    const logEntry = {
        timestamp,
        message,
        type,
        user: currentUser?.username || 'System'
    };
    
    activityLogs.unshift(logEntry);
    
    // Keep only last 50 logs
    if (activityLogs.length > 50) {
        activityLogs = activityLogs.slice(0, 50);
    }
    
    updateRecentLogs();
}

// Update Recent Logs Display
function updateRecentLogs() {
    const recentLogsContainer = document.getElementById('recentLogs');
    const recentLogs = activityLogs.slice(0, 5);
    if (!recentLogsContainer) return;

    if (recentLogs.length === 0) {
        recentLogsContainer.innerHTML = '<div class="no-logs">No recent activity</div>';
        return;
    }

    recentLogsContainer.innerHTML = recentLogs.map(log => `
        <div class="log-item">
            <div class="log-time">${log.timestamp.split(' ')[1]}</div>
            <div class="log-message">${log.message}</div>
        </div>
    `).join('');
}

// Initialize User Interface Elements
function initializeUserInterface() {
    // Notification functionality is now handled by notifications.js
    
    // Settings button
    const settingsBtn = document.getElementById('settingsBtn');
    if (settingsBtn) {
        settingsBtn.addEventListener('click', function() {
            // Switch to settings section
            document.querySelector('[data-section="settings"]').click();
        });
    }

    // Theme toggle (frontend-only)
    const themeToggle = document.getElementById('themeToggle');
    const rootEl = document.documentElement;
    function applyTheme(theme) {
        if (rootEl) rootEl.setAttribute('data-theme', theme);
        if (themeToggle) themeToggle.setAttribute('aria-pressed', theme === 'dark');
    }
    // Initialize from localStorage (default: light)
    const storedTheme = localStorage.getItem('labguard_theme') || 'light';
    applyTheme(storedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            const current = rootEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            const next = current === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            localStorage.setItem('labguard_theme', next);
            showToast(`Switched to ${next} theme`, 'info');
        });
    }
    
    // Add Class functionality
    initializeAddClass();
    
    // Settings functionality
    initializeSettings();
}

// Initialize Add Class functionality
function initializeAddClass() {
    const addClassBtn = document.getElementById('addClassBtn');
    const addClassModal = document.getElementById('addClassModal');
    const addClassForm = document.getElementById('addClassForm');
    const cancelClassBtn = document.getElementById('cancelClassBtn');
    
    if (addClassBtn && addClassModal) {
        // Open modal
        addClassBtn.addEventListener('click', function() {
            addClassModal.classList.remove('hidden');
        });
        
        // Close modal
        cancelClassBtn.addEventListener('click', function() {
            addClassModal.classList.add('hidden');
            addClassForm.reset();
        });
        
        // Close modal when clicking outside
        addClassModal.addEventListener('click', function(e) {
            if (e.target === addClassModal) {
                addClassModal.classList.add('hidden');
                addClassForm.reset();
            }
        });
        
        // Handle form submission
        addClassForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleAddClass();
        });
    }
}

// Handle Add Class form submission
function handleAddClass() {
    const formData = new FormData(document.getElementById('addClassForm'));
    const classData = {
        name: formData.get('className'),
        code: formData.get('classCode'),
        instructor: formData.get('instructor'),
        day: formData.get('day'),
        startTime: formData.get('startTime'),
        endTime: formData.get('endTime'),
        room: formData.get('room'),
        capacity: formData.get('capacity'),
        description: formData.get('description')
    };
    
    // Validate required fields
    if (!classData.name || !classData.code || !classData.instructor || !classData.day || !classData.startTime || !classData.endTime) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    // Add class to timetable (simulate adding to database)
    addClassToTimetable(classData);
    
    // Close modal and reset form
    document.getElementById('addClassModal').classList.add('hidden');
    document.getElementById('addClassForm').reset();
    
    // Show success message
    showToast(`Class "${classData.name}" added successfully!`, 'success');
    
    // Log activity
    logActivity(`Added new class: ${classData.name} (${classData.code})`, 'info');
}

// Add class to timetable display
function addClassToTimetable(classData) {
    // Find the appropriate time slot and day column
    const dayColumns = {
        'monday': 1,
        'tuesday': 2,
        'wednesday': 3,
        'thursday': 4,
        'friday': 5
    };
    
    const columnIndex = dayColumns[classData.day.toLowerCase()];
    if (!columnIndex) return;
    
    // Find time slot (simplified - in real app would be more sophisticated)
    const timeSlots = document.querySelectorAll('.class-slot');
    
    // For demo, add to first available slot in the selected day
    const daySlots = Array.from(timeSlots).filter((slot, index) => {
        return Math.floor(index / 5) === columnIndex - 1;
    });
    
    const availableSlot = daySlots.find(slot => !slot.classList.contains('occupied'));
    
    if (availableSlot) {
        availableSlot.classList.add('occupied');
        availableSlot.innerHTML = `
            <div class="class-name">${classData.name}</div>
            <div class="class-teacher">${classData.instructor}</div>
            <div class="class-code">${classData.code}</div>
        `;
    }
    
    // Update current class info if it's the active class
    updateCurrentClassInfo(classData);
}

// Initialize Settings functionality
function initializeSettings() {
    // Settings tabs
    const settingsTabs = document.querySelectorAll('.settings-tab');
    const settingsContents = document.querySelectorAll('.settings-content');
    
    settingsTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            
            // Update active tab
            settingsTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding content
            settingsContents.forEach(content => {
                content.classList.add('hidden');
            });
            
            const targetContent = document.getElementById(`${tabId}-tab`);
            if (targetContent) {
                targetContent.classList.remove('hidden');
            }
        });
    });
    
    // Edit Profile functionality
    const editProfileBtn = document.getElementById('editProfileBtn');
    if (editProfileBtn) {
        editProfileBtn.addEventListener('click', function() {
            showEditProfileModal();
        });
    }
    
    // Photo Upload functionality
    initializePhotoUpload();
}

// Show Edit Profile Modal
function showEditProfileModal() {
    // Create modal dynamically
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'editProfileModal';
    
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-user-edit"></i> Edit Profile</h3>
                <button class="close-btn" onclick="closeEditProfileModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="editProfileForm">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="editName">Full Name</label>
                            <input type="text" id="editName" name="name" value="Dr. Sarah Johnson" required>
                        </div>
                        <div class="form-group">
                            <label for="editRole">Role</label>
                            <input type="text" id="editRole" name="role" value="Lab Administrator" required>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="editEmployeeId">Employee ID</label>
                            <input type="text" id="editEmployeeId" name="employeeId" value="EMP-2024-001" required>
                        </div>
                        <div class="form-group">
                            <label for="editDepartment">Department</label>
                            <input type="text" id="editDepartment" name="department" value="Laboratory Safety" required>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="editEmail">Email</label>
                            <input type="email" id="editEmail" name="email" value="sarah.johnson@labguard.com" required>
                        </div>
                        <div class="form-group">
                            <label for="editPhone">Phone</label>
                            <input type="tel" id="editPhone" name="phone" value="+1-555-0123" required>
                        </div>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" onclick="closeEditProfileModal()" class="btn-secondary">Cancel</button>
                <button type="submit" form="editProfileForm" class="btn-primary">Save Changes</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Handle form submission
    const form = document.getElementById('editProfileForm');
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        updateProfile();
    });
}

// Close Edit Profile Modal
function closeEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    if (modal) {
        modal.remove();
    }
}

// Update Profile
function updateProfile() {
    const form = document.getElementById('editProfileForm');
    const formData = new FormData(form);
    
    // Update profile display
    document.getElementById('profileName').textContent = formData.get('name');
    document.getElementById('profileRole').textContent = formData.get('role');
    document.getElementById('employeeId').textContent = formData.get('employeeId');
    document.getElementById('department').textContent = formData.get('department');
    document.getElementById('profileEmail').textContent = formData.get('email');
    document.getElementById('profilePhone').textContent = formData.get('phone');
    
    // Update navigation user info
    const userNameElement = document.querySelector('.user-name');
    if (userNameElement) {
        userNameElement.textContent = formData.get('name');
    }
    
    // Close modal
    closeEditProfileModal();
    
    // Show success message
    showToast('Profile updated successfully!', 'success');
    
    // Log activity
    logActivity('Profile information updated', 'info');
}

// Initialize Photo Upload functionality
function initializePhotoUpload() {
    const photoUploadOverlay = document.getElementById('photoUploadOverlay');
    const photoUpload = document.getElementById('photoUpload');
    const profileImage = document.getElementById('profileImage');
    const defaultAvatar = document.getElementById('defaultAvatar');
    const profilePhoto = document.querySelector('.profile-photo');
    
    if (photoUploadOverlay && photoUpload && profileImage) {
        // Click on photo area to trigger file upload
        profilePhoto.addEventListener('click', function() {
            photoUpload.click();
        });
        
        // Handle file selection
        photoUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                handlePhotoUpload(file);
            }
        });
        
        // Load saved photo from localStorage if exists
        loadSavedPhoto();
    }
}

// Handle photo upload
function handlePhotoUpload(file) {
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showToast('Please select a valid image file', 'error');
        return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showToast('Image size should be less than 5MB', 'error');
        return;
    }
    
    // Create FileReader to read the file
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const imageDataUrl = e.target.result;
        
        // Update the profile image
        updateProfilePhoto(imageDataUrl);
        
        // Save to localStorage
        localStorage.setItem('labguard_profile_photo', imageDataUrl);
        
        // Show success message
        showToast('Profile photo updated successfully!', 'success');
        
        // Log activity
        logActivity('Profile photo updated', 'info');
    };
    
    reader.onerror = function() {
        showToast('Error reading the image file', 'error');
    };
    
    // Read the file as data URL
    reader.readAsDataURL(file);
}

// Update profile photo display
function updateProfilePhoto(imageDataUrl) {
    const profileImage = document.getElementById('profileImage');
    const defaultAvatar = document.getElementById('defaultAvatar');
    const removePhotoBtn = document.getElementById('removePhotoBtn');
    
    if (profileImage && defaultAvatar) {
        // Set the image source
        profileImage.src = imageDataUrl;
        
        // Show image and hide default avatar
        profileImage.classList.remove('hidden');
        defaultAvatar.classList.add('hidden');
        
        // Show remove photo button
        if (removePhotoBtn) {
            removePhotoBtn.classList.remove('hidden');
        }
    }
}

// Load saved photo from localStorage
function loadSavedPhoto() {
    const savedPhoto = localStorage.getItem('labguard_profile_photo');
    if (savedPhoto) {
        updateProfilePhoto(savedPhoto);
    }
}

// Remove profile photo
function removeProfilePhoto() {
    const profileImage = document.getElementById('profileImage');
    const defaultAvatar = document.getElementById('defaultAvatar');
    const removePhotoBtn = document.getElementById('removePhotoBtn');
    
    if (profileImage && defaultAvatar) {
        // Hide image and show default avatar
        profileImage.classList.add('hidden');
        defaultAvatar.classList.remove('hidden');
        
        // Clear the image source
        profileImage.src = '';
        
        // Hide remove photo button
        if (removePhotoBtn) {
            removePhotoBtn.classList.add('hidden');
        }
        
        // Remove from localStorage
        localStorage.removeItem('labguard_profile_photo');
        
        // Show success message
        showToast('Profile photo removed', 'info');
        
        // Log activity
        logActivity('Profile photo removed', 'info');
    }
}

// Make functions global for onclick handlers
window.closeEditProfileModal = closeEditProfileModal;
window.removeProfilePhoto = removeProfilePhoto;

// Toast Notification System
function showToast(message, type = 'info') {
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        // Fallback: create a container if page doesn't include one
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.className = 'toast-container';
        toastContainer.setAttribute('role', 'status');
        toastContainer.setAttribute('aria-live', 'polite');
        toastContainer.setAttribute('aria-atomic', 'true');
        document.body.appendChild(toastContainer);
    }
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = getToastIcon(type);
    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
    
    // Add entrance animation
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
}

function getToastIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
    }
}

// Add CSS for additional components
const additionalStyles = document.createElement('style');
additionalStyles.textContent = `
    .toast {
        background: white;
        border-radius: 12px;
        padding: 1rem;
        margin-bottom: 1rem;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        display: flex;
        align-items: center;
        gap: 0.75rem;
        min-width: 300px;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        border-left: 4px solid;
    }
    
    .toast.show {
        transform: translateX(0);
    }
    
    .toast-success { border-left-color: #10b981; color: #059669; }
    .toast-error { border-left-color: #ef4444; color: #dc2626; }
    .toast-warning { border-left-color: #f59e0b; color: #d97706; }
    .toast-info { border-left-color: #2563eb; color: #1d4ed8; }
    
    .toast-close {
        background: none;
        border: none;
        cursor: pointer;
        margin-left: auto;
        padding: 0.25rem;
        border-radius: 4px;
        transition: background 0.2s ease;
    }
    
    .toast-close:hover {
        background: rgba(0, 0, 0, 0.1);
    }
    
    .log-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.5rem;
        border-radius: 6px;
        margin-bottom: 0.5rem;
        background: var(--light-gray);
        font-size: 0.8rem;
    }
    
    .log-time {
        color: var(--text-secondary);
        font-weight: 500;
        min-width: 60px;
    }
    
    .log-message {
        color: var(--text-primary);
    }
`;
document.head.appendChild(additionalStyles);
