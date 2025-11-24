// Accessibility utilities: modal focus trap and focus management
(function() {
    'use strict';

    const focusableSelectors = 'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, object, embed, [tabindex]:not([tabindex="-1"]), [contenteditable]';
    let activeModal = null;
    let lastFocused = null;

    function getFocusableElements(container) {
        return Array.from(container.querySelectorAll(focusableSelectors)).filter(el => el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement);
    }

    function trapFocus(modal) {
        if (!modal) return;
        if (activeModal === modal) return;
        activeModal = modal;
        lastFocused = document.activeElement;

        const focusable = getFocusableElements(modal);
        const first = focusable[0] || modal;
        const last = focusable[focusable.length - 1] || modal;

        // Focus the modal or first focusable element
        try { first.focus(); } catch(e) {}

        function handleKey(e) {
            if (e.key === 'Tab') {
                if (focusable.length === 0) {
                    e.preventDefault();
                    return;
                }
                if (e.shiftKey) {
                    if (document.activeElement === first) {
                        e.preventDefault();
                        last.focus();
                    }
                } else {
                    if (document.activeElement === last) {
                        e.preventDefault();
                        first.focus();
                    }
                }
            }
            if (e.key === 'Escape') {
                // close modal if it has a .close-btn inside
                const closeBtn = modal.querySelector('.close-btn');
                if (closeBtn) closeBtn.click();
            }
        }

        modal.__lg_keyhandler = handleKey;
        document.addEventListener('keydown', handleKey);
    }

    function releaseFocus(modal) {
        if (!modal) return;
        if (modal.__lg_keyhandler) {
            document.removeEventListener('keydown', modal.__lg_keyhandler);
            delete modal.__lg_keyhandler;
        }
        activeModal = null;
        try { if (lastFocused) lastFocused.focus(); } catch(e) {}
        lastFocused = null;
    }

    // Simple monitor to detect visible modals and enable trapping
    function monitorModals() {
        const modals = Array.from(document.querySelectorAll('.modal'));
        modals.forEach(modal => {
            const isHidden = modal.classList.contains('hidden');
            if (!isHidden && !modal.__lg_trapped) {
                modal.__lg_trapped = true;
                trapFocus(modal);
            }
            if (isHidden && modal.__lg_trapped) {
                modal.__lg_trapped = false;
                releaseFocus(modal);
            }
        });
    }

    // Start periodic monitoring
    setInterval(monitorModals, 250);

    // Expose for debugging
    window.LabGuardAccessibility = { trapFocus, releaseFocus };
})();
