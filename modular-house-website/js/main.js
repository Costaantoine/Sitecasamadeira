/**
 * BÂTIR - Premium Modular House Website
 * Main JavaScript - Interactions, Scroll Effects, Sound System, Localization
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initLocalization();
    initSmoothScroll();
    initNavigation();
    initScrollReveal();
    initParallax();
    initSoundSystem();
    initRainEffect();
    initHeroAnimation();
    initFormHandler();
});

/**
 * Localization System (i18n)
 */
function initLocalization() {
    const langButtons = document.querySelectorAll('[data-lang]');
    const storedLang = localStorage.getItem('batir_lang') || 'fr';

    // Set initial language
    setLanguage(storedLang);

    // Event listeners
    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            setLanguage(lang);
        });
    });
}

function setLanguage(lang) {
    if (!window.translations || !window.translations[lang]) return;

    // Update active button state
    document.querySelectorAll('[data-lang]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });

    // Update text content
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (window.translations[lang][key]) {
            // Handle HTML content if needed (for specific tags)
            if (el.tagName === 'H1' || el.tagName === 'H2' || el.classList.contains('section-title')) {
                el.innerHTML = window.translations[lang][key];
            } else {
                el.textContent = window.translations[lang][key];
            }
        }
    });

    // Update html lang attribute
    document.documentElement.lang = lang;
    localStorage.setItem('batir_lang', lang);
}

/**
 * Smooth Scroll for anchor links
 */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const navHeight = document.querySelector('.nav').offsetHeight;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                // Close mobile menu if open
                document.querySelector('.nav-menu').classList.remove('open');
            }
        });
    });
}

/**
 * Navigation - Scroll state & Mobile toggle
 */
function initNavigation() {
    const nav = document.getElementById('nav');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.querySelector('.nav-menu');

    // Scroll effect
    let lastScroll = 0;
    const scrollThreshold = 50;

    const handleScroll = throttle(() => {
        const currentScroll = window.pageYOffset;

        if (currentScroll > scrollThreshold) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }

        lastScroll = currentScroll;
    }, 16);

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Mobile toggle
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('open');
            navToggle.classList.toggle('open');
        });
    }

    // Close menu on click outside
    document.addEventListener('click', (e) => {
        if (!nav.contains(e.target) && navMenu.classList.contains('open')) {
            navMenu.classList.remove('open');
            navToggle.classList.remove('open');
        }
    });
}

/**
 * Scroll Reveal Animation
 */
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal');

    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.1
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });
}

/**
 * Subtle Parallax Effect for Hero
 */
function initParallax() {
    const hero = document.querySelector('.hero');
    const heroImage = document.querySelector('.hero-image');

    if (!hero || !heroImage) return;

    const handleParallax = throttle(() => {
        const scrolled = window.pageYOffset;
        const heroHeight = hero.offsetHeight;

        // Only apply parallax when hero is in view
        if (scrolled < heroHeight) {
            const parallaxValue = scrolled * 0.3;
            heroImage.style.transform = `scale(1.1) translateY(${parallaxValue}px)`;
        }
    }, 16);

    window.addEventListener('scroll', handleParallax, { passive: true });
}

/**
 * Sound System - Image Specific Audio
 */
function initSoundSystem() {
    const soundToggle = document.getElementById('soundToggle');
    if (!soundToggle) return;

    const soundManager = new SoundManager();
    soundManager.init(); // Preload sounds

    soundToggle.addEventListener('click', () => {
        const isEnabled = soundManager.toggle();
        soundToggle.classList.toggle('active', isEnabled);

        // Trigger initial check if enabled
        if (isEnabled) handleScrollSounds();
    });

    // Pause on visibility change
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && soundManager.enabled) {
            soundManager.stopAll();
        }
    });

    // Scroll Detection for Audio
    const handleScrollSounds = throttle(() => {
        if (!soundManager.enabled) return;

        const triggers = document.querySelectorAll('.sound-trigger');
        const center = window.scrollY + (window.innerHeight / 2); // Center of viewport

        let activeSound = null;

        // Check which trigger is currently "focused"
        // Focused means the center of the viewport is over the image
        triggers.forEach(trigger => {
            const rect = trigger.getBoundingClientRect();
            const absoluteTop = rect.top + window.scrollY;
            const absoluteBottom = rect.bottom + window.scrollY;

            // Add a small buffer/margin to make it smoother
            if (center >= absoluteTop && center <= absoluteBottom) {
                activeSound = trigger.getAttribute('data-sound');
            }
        });

        if (activeSound) {
            soundManager.play(activeSound);
        } else {
            soundManager.stopAll();
        }
    }, 150);

    window.addEventListener('scroll', handleScrollSounds, { passive: true });
}

/**
 * Visual Rain Effect using Canvas
 */
function initRainEffect() {
    const container = document.getElementById('rainContainer');
    if (!container) return;

    const canvas = document.createElement('canvas');
    container.appendChild(canvas);

    // Set canvas size
    const resizeCanvas = () => {
        canvas.width = container.offsetWidth;
        canvas.height = container.offsetHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const ctx = canvas.getContext('2d');
    const drops = [];
    const count = 100;

    class Drop {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * -100;
            this.speed = 10 + Math.random() * 10;
            this.len = 10 + Math.random() * 20;
            this.alpha = 0.1 + Math.random() * 0.2;
        }
        update() {
            this.y += this.speed;
            if (this.y > canvas.height) this.reset();
        }
        draw() {
            ctx.strokeStyle = `rgba(255, 255, 255, ${this.alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x, this.y + this.len);
            ctx.stroke();
        }
    }

    for (let i = 0; i < count; i++) drops.push(new Drop());

    function animate() {
        // Only animate if section is roughly in view to save resources
        const rect = container.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drops.forEach(drop => {
                drop.update();
                drop.draw();
            });
        }
        requestAnimationFrame(animate);
    }
    animate();
}

/**
 * Hero Animation on Load
 */
function initHeroAnimation() {
    const hero = document.querySelector('.hero');
    const heroImage = document.querySelector('.hero-image');

    if (!hero || !heroImage) return;

    const activateHero = () => {
        setTimeout(() => {
            hero.classList.add('loaded');
            // Reveal hero content with stagger
            const heroReveals = hero.querySelectorAll('.reveal');
            heroReveals.forEach((el, i) => {
                setTimeout(() => {
                    el.classList.add('revealed');
                }, 200 + (i * 150));
            });
        }, 100);
    };

    if (heroImage.complete) {
        activateHero();
    } else {
        heroImage.addEventListener('load', activateHero);
    }
}

/**
 * Contact Form Handler
 */
function initFormHandler() {
    const form = document.getElementById('contactForm');

    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Simulate form submission
        const button = form.querySelector('button[type="submit"]');
        const originalText = button.textContent;
        const sendingText = document.documentElement.lang === 'en' ? 'Sending...' : 'Envoi en cours...';
        const sentText = document.documentElement.lang === 'en' ? 'Sent!' : 'Envoyé !';

        button.textContent = sendingText;
        button.disabled = true;

        setTimeout(() => {
            button.textContent = sentText;
            button.style.backgroundColor = '#6B8E23';

            setTimeout(() => {
                button.textContent = originalText;
                button.style.backgroundColor = '';
                button.disabled = false;
                form.reset();
            }, 3000);
        }, 1500);

        console.log('Form submitted:', data);
    });
}

/**
 * Utility: Throttle
 */
function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Utility: Debounce function
 */
function debounce(func, wait) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}
