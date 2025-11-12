// State management
let currentSection = 0;
let scrollProgress = 0;
let audioPlaying = false;
let ticking = false;
let currentTipCardIndex = 0;

// Initialize the experience
function init() {
    createStarfield();
    setupEventListeners();
    setupAudio();
    handleScroll();
}

// Setup audio
function setupAudio() {
    const audio = document.getElementById('backgroundAudio');
    const audioToggle = document.getElementById('audioToggle');
    
    audio.volume = 0.3;
    
    audioToggle.addEventListener('click', () => {
        if (audioPlaying) {
            audio.pause();
            audioToggle.classList.add('muted');
            audioPlaying = false;
        } else {
            audio.play().catch(e => console.log('Audio play failed:', e));
            audioToggle.classList.remove('muted');
            audioPlaying = true;
        }
    });
    
    const startAudio = () => {
        if (!audioPlaying) {
            audio.play().catch(e => console.log('Auto-play failed'));
            audioPlaying = true;
            audioToggle.classList.remove('muted');
        }
    };
    
    document.addEventListener('click', startAudio, { once: true });
    document.addEventListener('scroll', startAudio, { once: true });
}

// Create animated starfield
function createStarfield() {
    const starfield = document.getElementById('starfield');
    const particleCount = 150;
    const fragment = document.createDocumentFragment();
    
    for (let i = 0; i < particleCount; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const size = Math.random() * 3 + 1;
        const opacity = Math.random() * 0.7 + 0.3;
        const duration = Math.random() * 3 + 2;
        const delay = Math.random() * 2;
        
        star.style.cssText = `left:${x}%;top:${y}%;width:${size}px;height:${size}px;opacity:${opacity};animation:twinkle ${duration}s ease-in-out infinite ${delay}s`;
        
        fragment.appendChild(star);
    }
    
    starfield.appendChild(fragment);
}

// Setup event listeners
function setupEventListeners() {
    const startButton = document.getElementById('startButton');
    if (startButton) {
        startButton.addEventListener('click', () => scrollToSection(1));
    }
    
    // Use requestAnimationFrame for scroll performance
    window.addEventListener('scroll', requestTick, { passive: true });
}

// Request animation frame for scroll
function requestTick() {
    if (!ticking) {
        requestAnimationFrame(handleScroll);
        ticking = true;
    }
}

// Scroll to specific section
function scrollToSection(sectionIndex) {
    currentSection = sectionIndex;
    const element = document.getElementById(`section-${sectionIndex}`);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Handle scroll events - optimized
function handleScroll() {
    ticking = false;
    const scrolled = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = (scrolled / maxScroll) * 100;
    
    const sectionHeight = window.innerHeight;
    currentSection = Math.min(Math.floor(scrolled / sectionHeight), 1);
    
    applyScrollEffects(scrolled);
}

// Apply scroll-based effects - optimized
function applyScrollEffects(scrolled) {
    const viewportHeight = window.innerHeight;
    
    // Hero parallax - only if in view
    if (scrolled < viewportHeight) {
        const heroContent = document.querySelector('.hero-content');
        if (heroContent) {
            heroContent.style.transform = `translateY(${scrolled * 0.5}px)`;
            heroContent.style.opacity = 1 - (scrolled / viewportHeight);
        }
    }
    
    // Animate transition texts
    animateTransitionTexts(scrolled, viewportHeight);
    
    // Animate cloud
    animateCloudImage(scrolled, viewportHeight);
    
    // Animate timeline
    animateTimeline(scrolled, viewportHeight);
    
    // Control visibility of tips cards in section 2
    toggleTipsCardsVisibility(scrolled, viewportHeight);
    
    // Control visibility of side timeline in section 2
    toggleSideTimelineVisibility(scrolled, viewportHeight);
}

// Animate transition texts - optimized
function animateTransitionTexts(scrolled, viewportHeight) {
    const transitionSections = document.querySelectorAll('.transition-section');
    
    transitionSections.forEach(section => {
        const text = section.querySelector('.transition-text');
        if (!text) return;
        
        const sectionTop = section.offsetTop;
        const scrollProgress = (scrolled - sectionTop + viewportHeight) / viewportHeight;
        
        if (scrollProgress > 0 && scrollProgress < 2) {
            let opacity, translateY, scale;
            
            if (scrollProgress < 1) {
                opacity = Math.min(1, scrollProgress);
                translateY = 100 - (scrollProgress * 150);
                scale = 0.8 + (scrollProgress * 0.4);
            } else {
                const exitProgress = scrollProgress - 1;
                opacity = Math.max(0, 1 - (exitProgress * 1.2));
                translateY = -50 - (exitProgress * 100);
                scale = 1.2 + (exitProgress * 0.5);
            }
            
            text.style.transform = `translateY(${translateY}px) scale(${scale})`;
            text.style.opacity = opacity;
        } else if (scrollProgress <= 0) {
            text.style.transform = 'translateY(100px) scale(0.8)';
            text.style.opacity = 0;
        }
    });
}

// Animate cloud - optimized
function animateCloudImage(scrolled, viewportHeight) {
    const cloudSection = document.getElementById('cloud-transition');
    const cloudImage = document.querySelector('.cloud-image');
    
    if (!cloudSection || !cloudImage) return;
    
    const sectionTop = cloudSection.offsetTop;
    const scrollProgress = (scrolled - sectionTop + viewportHeight) / viewportHeight;
    
    if (scrollProgress > 0 && scrollProgress < 2) {
        let opacity, translateY, scale;
        
        if (scrollProgress < 1) {
            opacity = Math.min(1, scrollProgress);
            translateY = 100 - (scrollProgress * 150);
            scale = 0.8 + (scrollProgress * 0.4);
        } else {
            const exitProgress = scrollProgress - 1;
            opacity = Math.max(0, 1 - (exitProgress * 1.2));
            translateY = -50 - (exitProgress * 100);
            scale = 1.2 + (exitProgress * 0.5);
        }
        
        cloudImage.style.transform = `translateY(${translateY}px) scale(${scale})`;
        cloudImage.style.opacity = opacity;
    } else if (scrollProgress <= 0) {
        cloudImage.style.transform = 'translateY(100px) scale(0.8)';
        cloudImage.style.opacity = 0;
    }
}

// Animate timeline - optimized
function animateTimeline(scrolled, viewportHeight) {
    const section1 = document.getElementById('section-1');
    if (!section1) return;
    
    const sectionTop = section1.offsetTop;
    const stages = document.querySelectorAll('.timeline-stage');
    const triggerPoint = scrolled + viewportHeight * 0.7;
    
    stages.forEach(stage => {
        const stageTop = stage.offsetTop + sectionTop;
        if (triggerPoint > stageTop) {
            stage.classList.add('active');
        }
    });
}

// Toggle tips cards visibility when section-2 is in view
function toggleTipsCardsVisibility(scrolled, viewportHeight) {
    const section2 = document.getElementById('section-2');
    const contentRight = document.querySelector('#section-2 .content-right');
    
    if (!section2 || !contentRight) return;
    
    const sectionTop = section2.offsetTop;
    const sectionBottom = sectionTop + section2.offsetHeight;
    const scrollBottom = scrolled + viewportHeight;
    
    // Check if section-2 is prominently in viewport (at least 40% through the viewport)
    // This delays the appearance until the section is more visible
    const triggerPoint = scrolled + (viewportHeight * 0.4);
    const isInView = triggerPoint > sectionTop && scrolled < sectionBottom - (viewportHeight * 0.3);
    
    if (isInView) {
        contentRight.classList.add('visible');
    } else {
        contentRight.classList.remove('visible');
    }
}

// Toggle side timeline visibility when section-2 is in view
function toggleSideTimelineVisibility(scrolled, viewportHeight) {
    const section2 = document.getElementById('section-2');
    const sideTimeline = document.querySelector('.side-timeline');
    
    if (!section2 || !sideTimeline) return;
    
    const sectionTop = section2.offsetTop;
    const sectionBottom = sectionTop + section2.offsetHeight;
    
    // Show timeline when section-2 is prominently in viewport
    const triggerPoint = scrolled + (viewportHeight * 0.4);
    const isInView = triggerPoint > sectionTop && scrolled < sectionBottom - (viewportHeight * 0.3);
    
    if (isInView) {
        sideTimeline.classList.add('visible');
    } else {
        sideTimeline.classList.remove('visible');
    }
}

// Run initialization when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}