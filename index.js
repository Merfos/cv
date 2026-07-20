document.addEventListener('DOMContentLoaded', () => {
    // Scroll Reveal Animation
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal-item, .land-item').forEach(item => {
        observer.observe(item);
    });

    // 3D Tilt Effect on Project Cards
    const TILT_MAX = 15;       // max rotation degrees
    const PERSPECTIVE = 700;   // camera distance in px

    function initTilt(card) {
        const inner = card.querySelector('.card-inner');
        
        // Inject shine element inside card-inner (respects overflow:hidden clipping)
        const shine = document.createElement('div');
        shine.className = 'tilt-shine';
        if (inner) inner.appendChild(shine);

        let raf = null;
        let currentX = 0, currentY = 0;
        let targetX = 0, targetY = 0;
        let isHovered = false;

        function lerp(a, b, t) { return a + (b - a) * t; }

        function tick() {
            currentX = lerp(currentX, targetX, 0.08);
            currentY = lerp(currentY, targetY, 0.08);

            card.style.transform = `perspective(${PERSPECTIVE}px) rotateX(${currentY}deg) rotateY(${currentX}deg) scale3d(1.03,1.03,1.03)`;

            // Shine follows mouse
            shine.style.background = `radial-gradient(circle at ${50 + currentX * 2.5}% ${50 - currentY * 2.5}%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 60%)`;

            const stillMoving = Math.abs(currentX - targetX) > 0.01 || Math.abs(currentY - targetY) > 0.01;
            if (isHovered || stillMoving) {
                raf = requestAnimationFrame(tick);
            } else {
                card.style.transform = '';
                shine.style.background = '';
            }
        }

        card.addEventListener('mouseenter', () => {
            isHovered = true;
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(tick);
        });

        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top)  / rect.height;
            targetX =  (x - 0.5) * TILT_MAX * 2;
            targetY = -(y - 0.5) * TILT_MAX * 2;
        });

        card.addEventListener('mouseleave', () => {
            isHovered = false;
            targetX = 0;
            targetY = 0;
            // tick() will self-terminate once settled
            if (!raf) raf = requestAnimationFrame(tick);
        });
    }

    document.querySelectorAll('.project-card').forEach(initTilt);

    // Copy Email to Clipboard
    const emailPill = document.querySelector('.email-pill');
    const emailText = document.querySelector('.email-text');
    const originalText = emailText.textContent;

    emailPill.addEventListener('click', (e) => {
        e.preventDefault();
        
        navigator.clipboard.writeText(emailPill.dataset.email).then(() => {
            // Trigger animation
            emailPill.classList.add('copied');
            
            setTimeout(() => {
                emailPill.classList.remove('copied');
            }, 2000);
        }).catch(err => {
            console.error('Failed to copy email: ', err);
        });
    });

    // Segment Control Tab Switcher
    const segmentContainer = document.querySelector('.segment-container');
    const segmentButtons = document.querySelectorAll('.segment-btn');

    // Make initial active tab visible
    const initialActiveContent = document.querySelector('.segment-content.active');
    if (initialActiveContent) {
        setTimeout(() => {
            initialActiveContent.classList.add('visible');
        }, 100);
    }

    segmentButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const index = btn.dataset.index;
            const target = btn.dataset.target;

            if (btn.classList.contains('active')) return;

            // Update buttons state
            segmentButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Update background slider position
            segmentContainer.setAttribute('data-active', index);

            // Transition content
            const currentActiveContent = document.querySelector('.segment-content.active');
            if (currentActiveContent) {
                currentActiveContent.classList.remove('visible');
                
                setTimeout(() => {
                    currentActiveContent.classList.remove('active');
                    
                    const newActiveContent = document.getElementById(`content-${target}`);
                    if (newActiveContent) {
                        newActiveContent.classList.add('active');
                        // Force layout reflow
                        newActiveContent.offsetHeight;
                        newActiveContent.classList.add('visible');
                        
                        // Instantly reveal interior land-items if they haven't been shown
                        newActiveContent.querySelectorAll('.reveal-item, .land-item').forEach(item => {
                            item.classList.add('visible');
                        });
                    }
                }, 300); // Wait for fade-out to finish
            }
        });
    });

    // Dynamic top fade gradient — appears when cards scroll up past segment control
    const scrollContainer = document.getElementById('scroll-container');
    const scrollWrapper = document.getElementById('scroll-wrapper');

    if (scrollContainer && scrollWrapper) {
        scrollContainer.addEventListener('scroll', () => {
            scrollWrapper.classList.toggle('scrolled', scrollContainer.scrollTop > 8);
        });
    }
});
