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
        // Wire any theme toggle buttons (may exist on multiple pages)
        function toggleTheme() {
            const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            const next = current === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            localStorage.setItem('labguard_theme', next);
            // Update aria-pressed on all toggles
            document.querySelectorAll('#themeToggle').forEach(btn => btn.setAttribute('aria-pressed', next === 'dark'));
        }

        document.addEventListener('click', function(e) {
            const t = e.target.closest && e.target.closest('#themeToggle');
            if (t) {
                toggleTheme();
            }
        });
    } catch (e) {
        console.warn('Theme init failed', e);
    }
})();
