// LabGuard+ Notification System
class NotificationManager {
    constructor() {
        this.notifications = [];
        this.currentFilter = 'all';
        this.isOpen = false;
        this.init();
    }

    init() {
        this.generateSampleNotifications();
        this.bindEvents();
        this.updateNotificationCount();
        this.renderNotifications();
        
        // Auto-generate new notifications periodically
        setInterval(() => {
            this.generateRandomNotification();
        }, 30000); // Every 30 seconds
    }

    bindEvents() {
        // Toggle notification panel
        const notificationBtn = document.getElementById('notificationBtn');
        const notificationPanel = document.getElementById('notificationPanel');
        
        if (notificationBtn) {
            notificationBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.togglePanel();
            });
        }

        // Close panel when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.notification-container')) {
                this.closePanel();
            }
        });

        // Filter buttons
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setFilter(btn.dataset.filter);
                this.updateFilterButtons();
                this.renderNotifications();
            });
        });

        // Action buttons
        const markAllReadBtn = document.getElementById('markAllRead');
        const clearAllBtn = document.getElementById('clearAll');
        const viewAllBtn = document.getElementById('viewAllNotifications');

        if (markAllReadBtn) {
            markAllReadBtn.addEventListener('click', () => {
                this.markAllAsRead();
            });
        }

        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => {
                this.clearAllNotifications();
            });
        }

        if (viewAllBtn) {
            viewAllBtn.addEventListener('click', () => {
                this.viewAllNotifications();
            });
        }
    }

    generateSampleNotifications() {
        const sampleNotifications = [
            {
                id: 1,
                type: 'alert',
                title: 'High Gas Level Detected',
                message: 'CO2 levels in Zone A have exceeded safe threshold (1200 ppm). Immediate attention required.',
                timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
                read: false,
                priority: 'high'
            },
            {
                id: 2,
                type: 'warning',
                title: 'Temperature Rising',
                message: 'Lab temperature has reached 28°C. Consider activating cooling system.',
                timestamp: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
                read: false,
                priority: 'medium'
            },
            {
                id: 3,
                type: 'access',
                title: 'New User Access',
                message: 'Student ID: ST2024001 has been granted lab access for Chemistry Lab.',
                timestamp: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
                read: true,
                priority: 'low'
            },
            {
                id: 4,
                type: 'system',
                title: 'System Update Complete',
                message: 'LabGuard+ system has been updated to version 2.1.3. New features available.',
                timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
                read: true,
                priority: 'low'
            },
            {
                id: 5,
                type: 'info',
                title: 'Scheduled Maintenance',
                message: 'System maintenance scheduled for tonight at 2:00 AM. Expected downtime: 30 minutes.',
                timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
                read: false,
                priority: 'medium'
            },
            {
                id: 6,
                type: 'success',
                title: 'Backup Completed',
                message: 'Daily system backup completed successfully. All data secured.',
                timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
                read: true,
                priority: 'low'
            }
        ];

        this.notifications = sampleNotifications;
    }

    generateRandomNotification() {
        const types = ['alert', 'warning', 'info', 'system', 'access'];
        const randomType = types[Math.floor(Math.random() * types.length)];
        
        const templates = {
            alert: [
                { title: 'Gas Level Alert', message: 'Dangerous gas levels detected in Zone B. Evacuate immediately.' },
                { title: 'Fire Detection', message: 'Smoke detected in storage area. Fire suppression activated.' },
                { title: 'Motion Alert', message: 'Unauthorized movement detected after hours in Lab C.' }
            ],
            warning: [
                { title: 'High Humidity', message: 'Humidity levels reaching 75%. Equipment may be affected.' },
                { title: 'Power Fluctuation', message: 'Unstable power supply detected. UPS activated.' },
                { title: 'Sensor Malfunction', message: 'Temperature sensor in Zone A showing irregular readings.' }
            ],
            info: [
                { title: 'Class Schedule Update', message: 'Chemistry Lab session moved to 2:00 PM today.' },
                { title: 'New Equipment', message: 'New spectrometer installed in Lab B. Training available.' },
                { title: 'Weather Alert', message: 'Heavy rain expected. Check lab ventilation systems.' }
            ],
            system: [
                { title: 'Database Sync', message: 'Student database synchronized with university records.' },
                { title: 'Network Update', message: 'WiFi network configuration updated for better performance.' },
                { title: 'Security Patch', message: 'Security updates installed. System restart required.' }
            ],
            access: [
                { title: 'Access Granted', message: 'New faculty member added to system with full privileges.' },
                { title: 'Card Registered', message: 'RFID card registered for student ID: ST2024025.' },
                { title: 'Access Revoked', message: 'Lab access removed for graduated student ID: ST2021045.' }
            ]
        };

        const typeTemplates = templates[randomType];
        const randomTemplate = typeTemplates[Math.floor(Math.random() * typeTemplates.length)];
        
        const newNotification = {
            id: Date.now(),
            type: randomType,
            title: randomTemplate.title,
            message: randomTemplate.message,
            timestamp: new Date(),
            read: false,
            priority: randomType === 'alert' ? 'high' : randomType === 'warning' ? 'medium' : 'low'
        };

        this.notifications.unshift(newNotification);
        this.updateNotificationCount();
        this.renderNotifications();

        // Show toast for new notification
        this.showNotificationToast(newNotification);
    }

    showNotificationToast(notification) {
        if (window.showToast) {
            const toastType = notification.type === 'alert' ? 'error' : 
                            notification.type === 'warning' ? 'warning' : 
                            notification.type === 'success' ? 'success' : 'info';
            
            window.showToast(notification.title, toastType);
        }
    }

    togglePanel() {
        const panel = document.getElementById('notificationPanel');
        if (panel) {
            this.isOpen = !this.isOpen;
            if (this.isOpen) {
                panel.classList.remove('hidden');
            } else {
                panel.classList.add('hidden');
            }
        }
    }

    closePanel() {
        const panel = document.getElementById('notificationPanel');
        if (panel && this.isOpen) {
            panel.classList.add('hidden');
            this.isOpen = false;
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
    }

    updateFilterButtons() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === this.currentFilter);
        });
    }

    getFilteredNotifications() {
        if (this.currentFilter === 'all') {
            return this.notifications;
        }
        return this.notifications.filter(notification => notification.type === this.currentFilter);
    }

    updateNotificationCount() {
        const unreadCount = this.notifications.filter(n => !n.read).length;
        const countElement = document.getElementById('notificationCount');
        
        if (countElement) {
            if (unreadCount > 0) {
                countElement.textContent = unreadCount > 99 ? '99+' : unreadCount;
                countElement.style.display = 'block';
            } else {
                countElement.style.display = 'none';
            }
        }
    }

    renderNotifications() {
        const listElement = document.getElementById('notificationList');
        if (!listElement) return;

        const filteredNotifications = this.getFilteredNotifications();
        
        if (filteredNotifications.length === 0) {
            listElement.innerHTML = `
                <div class="notification-empty">
                    <i class="fas fa-bell-slash"></i>
                    <h4>No notifications</h4>
                    <p>You're all caught up! No ${this.currentFilter === 'all' ? '' : this.currentFilter + ' '}notifications at the moment.</p>
                </div>
            `;
            return;
        }

        listElement.innerHTML = filteredNotifications.map(notification => `
            <div class="notification-item ${!notification.read ? 'unread' : ''}" data-id="${notification.id}">
                <div class="notification-icon ${notification.type}">
                    <i class="fas ${this.getNotificationIcon(notification.type)}"></i>
                </div>
                <div class="notification-content">
                    <div class="notification-title">${notification.title}</div>
                    <div class="notification-message">${notification.message}</div>
                    <div class="notification-meta">
                        <span class="notification-time">${this.formatTime(notification.timestamp)}</span>
                        <span class="notification-type ${notification.type}">${notification.type}</span>
                    </div>
                </div>
            </div>
        `).join('');

        // Add click handlers for notification items
        listElement.querySelectorAll('.notification-item').forEach(item => {
            item.addEventListener('click', () => {
                const notificationId = parseInt(item.dataset.id);
                this.markAsRead(notificationId);
                this.handleNotificationClick(notificationId);
            });
        });
    }

    getNotificationIcon(type) {
        const icons = {
            alert: 'fa-exclamation-triangle',
            warning: 'fa-exclamation-circle',
            info: 'fa-info-circle',
            success: 'fa-check-circle',
            system: 'fa-cog',
            access: 'fa-key'
        };
        return icons[type] || 'fa-bell';
    }

    formatTime(timestamp) {
        const now = new Date();
        const diff = now - timestamp;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        
        return timestamp.toLocaleDateString();
    }

    markAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification && !notification.read) {
            notification.read = true;
            this.updateNotificationCount();
            this.renderNotifications();
        }
    }

    markAllAsRead() {
        this.notifications.forEach(notification => {
            notification.read = true;
        });
        this.updateNotificationCount();
        this.renderNotifications();
        
        if (window.showToast) {
            window.showToast('All notifications marked as read', 'success');
        }
    }

    clearAllNotifications() {
        if (confirm('Are you sure you want to clear all notifications? This action cannot be undone.')) {
            this.notifications = [];
            this.updateNotificationCount();
            this.renderNotifications();
            
            if (window.showToast) {
                window.showToast('All notifications cleared', 'info');
            }
        }
    }

    handleNotificationClick(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (!notification) return;

        // Handle different notification types
        switch (notification.type) {
            case 'alert':
                // Navigate to monitoring page for alerts
                this.navigateToSection('monitoring');
                break;
            case 'system':
                // Navigate to settings for system notifications
                this.navigateToSection('settings');
                break;
            case 'access':
                // Navigate to settings for access notifications
                this.navigateToSection('settings');
                break;
            default:
                // For other types, just close the panel
                this.closePanel();
                break;
        }
    }

    navigateToSection(sectionId) {
        // Trigger navigation to specific section
        const navItem = document.querySelector(`[data-section="${sectionId}"]`);
        if (navItem) {
            navItem.click();
        }
        this.closePanel();
    }

    viewAllNotifications() {
        // Navigate to logs page to view all notifications
        this.navigateToSection('logs');
    }

    // Public methods for external use
    addNotification(type, title, message, priority = 'low') {
        const notification = {
            id: Date.now(),
            type,
            title,
            message,
            timestamp: new Date(),
            read: false,
            priority
        };

        this.notifications.unshift(notification);
        this.updateNotificationCount();
        this.renderNotifications();
        this.showNotificationToast(notification);
    }

    getUnreadCount() {
        return this.notifications.filter(n => !n.read).length;
    }

    getAllNotifications() {
        return this.notifications;
    }
}

// Initialize notification manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.notificationManager = new NotificationManager();
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NotificationManager;
}
