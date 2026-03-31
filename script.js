// ===== DOM Ready =====
document.addEventListener('DOMContentLoaded', () => {
    initLoadingScreen();
    initNavbar();
    initHamburger();
    initScrollAnimations();
    initLightbox();
    initMusicPlayer();
    initCTABanner();
    initCounterAnimation();
    initPWA();
});

// ===== Loading Screen =====
function initLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    
    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            document.body.style.overflow = '';
        }, 800);
    });
    
    // Fallback: hide loading after 3 seconds max
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
        document.body.style.overflow = '';
    }, 3000);
}

// ===== Navbar Scroll Effect =====
function initNavbar() {
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        lastScroll = currentScroll;
    }, { passive: true });
}

// ===== Hamburger Menu =====
function initHamburger() {
    const hamburger = document.getElementById('hamburgerBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const navLinks = document.querySelectorAll('[data-nav]');
    
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
    });
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            hamburger.classList.remove('active');
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
            
            // Smooth scroll to section
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetEl = document.getElementById(targetId);
            if (targetEl) {
                const navbarHeight = navbar.offsetHeight;
                const targetPosition = targetEl.offsetTop - navbarHeight;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Close menu on outside click
    mobileMenu.addEventListener('click', (e) => {
        if (e.target === mobileMenu) {
            hamburger.classList.remove('active');
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
}

// ===== Scroll Animations =====
function initScrollAnimations() {
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
    
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Add stagger delay for grid items
                const siblings = entry.target.parentElement?.children;
                if (siblings) {
                    const index = Array.from(siblings).indexOf(entry.target);
                    entry.target.style.transitionDelay = `${index * 0.1}s`;
                }
            }
        });
    }, observerOptions);
    
    revealElements.forEach(el => observer.observe(el));
}

// ===== Lightbox Gallery =====
function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const galleryItems = document.querySelectorAll('.gallery-item');
    
    let currentIndex = 0;
    const images = [];
    
    galleryItems.forEach((item, index) => {
        const img = item.querySelector('img');
        images.push(img.src);
        
        item.addEventListener('click', () => {
            currentIndex = index;
            openLightbox(img.src);
        });
    });
    
    function openLightbox(src) {
        lightboxImg.src = src;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    function showPrev() {
        currentIndex = (currentIndex - 1 + images.length) % images.length;
        lightboxImg.src = images[currentIndex];
    }
    
    function showNext() {
        currentIndex = (currentIndex + 1) % images.length;
        lightboxImg.src = images[currentIndex];
    }
    
    lightboxClose.addEventListener('click', closeLightbox);
    lightboxPrev.addEventListener('click', showPrev);
    lightboxNext.addEventListener('click', showNext);
    
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') showPrev(); // RTL
        if (e.key === 'ArrowLeft') showNext(); // RTL
    });
    
    // Touch swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    
    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    
    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            if (diff > 0) showPrev(); // RTL swipe
            else showNext();
        }
    }, { passive: true });
}

// ===== Music Player =====
function initMusicPlayer() {
    const musicToggle = document.getElementById('musicToggle');
    const bgMusic = document.getElementById('bgMusic');
    let isPlaying = false;
    
    // Create ambient sound using Web Audio API
    let audioContext = null;
    let gainNode = null;
    let oscillators = [];
    
    function createAmbientSound() {
        if (audioContext) return;
        
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        gainNode = audioContext.createGain();
        gainNode.gain.value = 0.03; // Very low volume
        gainNode.connect(audioContext.destination);
        
        // Create a gentle ambient drone
        const frequencies = [130.81, 196.00, 261.63]; // C3, G3, C4
        
        frequencies.forEach((freq, i) => {
            const osc = audioContext.createOscillator();
            const oscGain = audioContext.createGain();
            
            osc.type = 'sine';
            osc.frequency.value = freq;
            oscGain.gain.value = 0.015 / (i + 1);
            
            // Add subtle vibrato
            const lfo = audioContext.createOscillator();
            const lfoGain = audioContext.createGain();
            lfo.type = 'sine';
            lfo.frequency.value = 0.3 + (i * 0.1);
            lfoGain.gain.value = 2;
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);
            lfo.start();
            
            osc.connect(oscGain);
            oscGain.connect(gainNode);
            osc.start();
            
            oscillators.push({ osc, lfo, oscGain });
        });
    }
    
    function stopAmbientSound() {
        oscillators.forEach(({ osc, lfo }) => {
            osc.stop();
            lfo.stop();
        });
        oscillators = [];
        if (audioContext) {
            audioContext.close();
            audioContext = null;
        }
    }
    
    musicToggle.addEventListener('click', () => {
        if (isPlaying) {
            stopAmbientSound();
            musicToggle.classList.remove('playing');
        } else {
            createAmbientSound();
            musicToggle.classList.add('playing');
        }
        isPlaying = !isPlaying;
    });
}

// ===== CTA Banner =====
function initCTABanner() {
    const ctaBanner = document.getElementById('ctaBanner');
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 400) {
            ctaBanner.classList.add('visible');
        } else {
            ctaBanner.classList.remove('visible');
        }
    }, { passive: true });
}

// ===== Counter Animation =====
function initCounterAnimation() {
    const counters = document.querySelectorAll('[data-count]');
    
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.5
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.dataset.count);
                animateCounter(counter, target);
                observer.unobserve(counter);
            }
        });
    }, observerOptions);
    
    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element, target) {
    let current = 0;
    const increment = target / 60;
    const duration = 1500;
    const stepTime = duration / 60;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target + '+';
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current);
        }
    }, stepTime);
}

// ===== PWA =====
function initPWA() {
    // Register Service Worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js')
                .then(registration => {
                    console.log('SW registered:', registration.scope);
                })
                .catch(error => {
                    console.log('SW registration failed:', error);
                });
        });
    }
    
    // PWA Install Prompt
    let deferredPrompt;
    const pwaInstall = document.getElementById('pwaInstall');
    const pwaInstallBtn = document.getElementById('pwaInstallBtn');
    const pwaInstallLater = document.getElementById('pwaInstallLater');
    const pwaInstallClose = document.getElementById('pwaInstallClose');
    
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        
        // Show install prompt after 30 seconds
        setTimeout(() => {
            pwaInstall.classList.add('show');
        }, 30000);
    });
    
    pwaInstallBtn?.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            console.log('Install outcome:', outcome);
            deferredPrompt = null;
        }
        pwaInstall.classList.remove('show');
    });
    
    pwaInstallLater?.addEventListener('click', () => {
        pwaInstall.classList.remove('show');
    });
    
    pwaInstallClose?.addEventListener('click', () => {
        pwaInstall.classList.remove('show');
    });
}

// ===== Smooth scroll for all anchor links =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const navbarHeight = document.getElementById('navbar').offsetHeight;
            window.scrollTo({
                top: target.offsetTop - navbarHeight,
                behavior: 'smooth'
            });
        }
    });
});

// ===== Touch feedback for buttons =====
document.querySelectorAll('.btn, .float-btn, .service-card').forEach(el => {
    el.addEventListener('touchstart', () => {
        el.style.transform = 'scale(0.97)';
    }, { passive: true });
    
    el.addEventListener('touchend', () => {
        el.style.transform = '';
    }, { passive: true });
});
