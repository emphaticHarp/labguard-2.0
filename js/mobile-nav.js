// Simple mobile sidebar toggle
(function() {
    function toggleSidebar(open) {
        if (open) {
            document.body.classList.add('sidebar-open');
        } else {
            document.body.classList.remove('sidebar-open');
        }
    }

    document.addEventListener('DOMContentLoaded', function() {
        const toggle = document.getElementById('mobileNavToggle');
        if (toggle) {
            toggle.addEventListener('click', function(e) {
                const isOpen = document.body.classList.contains('sidebar-open');
                toggleSidebar(!isOpen);
            });
        }

        // Close sidebar when clicking outside
        document.addEventListener('click', function(e) {
            if (!document.body.classList.contains('sidebar-open')) return;
            const sidebar = document.querySelector('.sidebar');
            const btn = document.getElementById('mobileNavToggle');
            if (!sidebar) return;
            if (sidebar.contains(e.target) || (btn && btn.contains(e.target))) return;
            toggleSidebar(false);
        });

        // Close on Escape
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') toggleSidebar(false);
        });
    });
})();
