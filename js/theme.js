// Small theme initializer for LabGuard
(function() {
    try {
        const root = document.documentElement;
        const stored = localStorage.getItem('labguard_theme');
        if (stored) {
            root.setAttribute('data-theme', stored);
        } else {
            // Default to light theme
            root.setAttribute('data-theme', 'light');
        }
    } catch (e) {
        console.warn('Theme init failed', e);
    }
})();
