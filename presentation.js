class PresentationController {
    constructor() {
        this.currentSlide = 1;
        this.totalSlides = document.querySelectorAll('.slide').length;
        this.init();
    }

    init() {
        this.updateDisplay();
        this.bindEvents();
        this.updateProgress();
    }

    bindEvents() {
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');

        prevBtn.addEventListener('click', () => this.previousSlide());
        nextBtn.addEventListener('click', () => this.nextSlide());

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                this.previousSlide();
            } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                this.nextSlide();
            } else if (e.key === 'Home') {
                this.goToSlide(1);
            } else if (e.key === 'End') {
                this.goToSlide(this.totalSlides);
            } else if (e.key >= '1' && e.key <= '9') {
                const slideNumber = parseInt(e.key);
                if (slideNumber <= this.totalSlides) {
                    this.goToSlide(slideNumber);
                }
            }
        });

        // Touch/swipe support
        let startX = null;
        let startY = null;

        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });

        document.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;

            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            
            const diffX = startX - endX;
            const diffY = startY - endY;

            // Determine if it's a horizontal swipe
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
                if (diffX > 0) {
                    // Swipe left - next slide
                    this.nextSlide();
                } else {
                    // Swipe right - previous slide
                    this.previousSlide();
                }
            }

            startX = null;
            startY = null;
        });

        // Mouse wheel navigation
        let wheelTimer;
        document.addEventListener('wheel', (e) => {
            clearTimeout(wheelTimer);
            wheelTimer = setTimeout(() => {
                if (e.deltaY > 0) {
                    this.nextSlide();
                } else if (e.deltaY < 0) {
                    this.previousSlide();
                }
            }, 50);
        });
    }

    nextSlide() {
        if (this.currentSlide < this.totalSlides) {
            this.currentSlide++;
            this.updateDisplay();
            this.updateProgress();
            this.announceSlideChange();
        }
    }

    previousSlide() {
        if (this.currentSlide > 1) {
            this.currentSlide--;
            this.updateDisplay();
            this.updateProgress();
            this.announceSlideChange();
        }
    }

    goToSlide(slideNumber) {
        if (slideNumber >= 1 && slideNumber <= this.totalSlides) {
            this.currentSlide = slideNumber;
            this.updateDisplay();
            this.updateProgress();
            this.announceSlideChange();
        }
    }

    updateDisplay() {
        // Hide all slides
        document.querySelectorAll('.slide').forEach(slide => {
            slide.classList.remove('active');
        });

        // Show current slide
        const currentSlideElement = document.getElementById(`slide-${this.currentSlide}`);
        if (currentSlideElement) {
            currentSlideElement.classList.add('active');
        }

        // Update counter
        document.getElementById('current-slide').textContent = this.currentSlide;
        document.getElementById('total-slides').textContent = this.totalSlides;

        // Update button states
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        
        prevBtn.disabled = this.currentSlide === 1;
        nextBtn.disabled = this.currentSlide === this.totalSlides;

        // Update button text for first and last slides
        if (this.currentSlide === 1) {
            prevBtn.textContent = '← Start';
        } else {
            prevBtn.textContent = '← Previous';
        }

        if (this.currentSlide === this.totalSlides) {
            nextBtn.textContent = 'End →';
        } else {
            nextBtn.textContent = 'Next →';
        }
    }

    updateProgress() {
        const progress = (this.currentSlide / this.totalSlides) * 100;
        document.getElementById('progress').style.width = `${progress}%`;
    }

    announceSlideChange() {
        // Announce slide change for screen readers
        const currentSlideElement = document.getElementById(`slide-${this.currentSlide}`);
        if (currentSlideElement) {
            const heading = currentSlideElement.querySelector('h1');
            if (heading) {
                const announcement = document.createElement('div');
                announcement.setAttribute('aria-live', 'polite');
                announcement.setAttribute('aria-atomic', 'true');
                announcement.style.position = 'absolute';
                announcement.style.left = '-10000px';
                announcement.textContent = `Slide ${this.currentSlide}: ${heading.textContent}`;
                document.body.appendChild(announcement);
                
                setTimeout(() => {
                    document.body.removeChild(announcement);
                }, 1000);
            }
        }
    }

    // Public methods for external control
    getCurrentSlide() {
        return this.currentSlide;
    }

    getTotalSlides() {
        return this.totalSlides;
    }

    // Presentation mode methods
    enterFullscreen() {
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen();
        } else if (document.documentElement.webkitRequestFullscreen) {
            document.documentElement.webkitRequestFullscreen();
        } else if (document.documentElement.msRequestFullscreen) {
            document.documentElement.msRequestFullscreen();
        }
    }

    exitFullscreen() {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }
}

// Global presentation controller instance
let presentationController;

// Initialize presentation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    presentationController = new PresentationController();
    
    // Add smooth transitions
    document.body.style.transition = 'all 0.3s ease';
    
    // Preload images for better performance
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        const imageUrl = img.src;
        const preloadImage = new Image();
        preloadImage.src = imageUrl;
    });

    // Add keyboard shortcuts info
    console.log(`
    🎯 Presentation Controls:
    ← → : Navigate slides
    Home/End : First/Last slide
    1-9 : Jump to slide number
    Mouse wheel : Navigate slides
    F11 : Fullscreen (recommended)
    ESC : Exit fullscreen
    `);
});

// Auto-hide mouse cursor after inactivity (presentation mode)
let mouseTimer;
let isMouseHidden = false;

document.addEventListener('mousemove', () => {
    if (isMouseHidden) {
        document.body.style.cursor = 'default';
        isMouseHidden = false;
    }
    
    clearTimeout(mouseTimer);
    mouseTimer = setTimeout(() => {
        document.body.style.cursor = 'none';
        isMouseHidden = true;
    }, 3000);
});

// Show cursor when mouse is needed
document.addEventListener('mouseenter', () => {
    document.body.style.cursor = 'default';
    isMouseHidden = false;
});

// Prevent context menu in presentation mode
document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

// Handle fullscreen changes
document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
        console.log('🎯 Presentation mode: ON');
        document.body.classList.add('presentation-mode');
    } else {
        console.log('🎯 Presentation mode: OFF');
        document.body.classList.remove('presentation-mode');
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    // Trigger a small delay to ensure proper rendering after resize
    setTimeout(() => {
        if (presentationController) {
            presentationController.updateDisplay();
        }
    }, 100);
});

// Add escape key to exit fullscreen
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.fullscreenElement) {
        if (presentationController) {
            presentationController.exitFullscreen();
        }
    }
    
    // F11 for fullscreen toggle
    if (e.key === 'F11') {
        e.preventDefault();
        if (document.fullscreenElement) {
            if (presentationController) {
                presentationController.exitFullscreen();
            }
        } else {
            if (presentationController) {
                presentationController.enterFullscreen();
            }
        }
    }
});

// Performance monitoring
window.addEventListener('load', () => {
    const loadTime = performance.now();
    console.log(`🚀 Presentation loaded in ${Math.round(loadTime)}ms`);
    
    // Check if all images are loaded
    const images = document.querySelectorAll('img');
    let loadedImages = 0;
    
    images.forEach(img => {
        if (img.complete) {
            loadedImages++;
        } else {
            img.addEventListener('load', () => {
                loadedImages++;
                if (loadedImages === images.length) {
                    console.log('🖼️ All images loaded successfully');
                }
            });
        }
    });
    
    if (loadedImages === images.length) {
        console.log('🖼️ All images loaded successfully');
    }
});

// Error handling for images
document.addEventListener('error', (e) => {
    if (e.target.tagName === 'IMG') {
        console.warn(`⚠️ Failed to load image: ${e.target.src}`);
        // You could replace with a placeholder image here
        e.target.style.background = '#f0f0f0';
        e.target.alt = 'Image not available';
    }
}, true);

// Utility functions for external use
window.PresentationUtils = {
    // Go to specific slide
    goToSlide: (slideNumber) => {
        if (presentationController) {
            presentationController.goToSlide(slideNumber);
        }
    },
    
    // Get current slide info
    getCurrentSlideInfo: () => {
        if (presentationController) {
            return {
                current: presentationController.getCurrentSlide(),
                total: presentationController.getTotalSlides()
            };
        }
        return null;
    },
    
    // Toggle fullscreen
    toggleFullscreen: () => {
        if (document.fullscreenElement) {
            if (presentationController) {
                presentationController.exitFullscreen();
            }
        } else {
            if (presentationController) {
                presentationController.enterFullscreen();
            }
        }
    },
    
    // Export slide titles for navigation
    getSlideTitles: () => {
        const slides = document.querySelectorAll('.slide');
        const titles = [];
        slides.forEach((slide, index) => {
            const heading = slide.querySelector('h1');
            titles.push({
                slideNumber: index + 1,
                title: heading ? heading.textContent : `Slide ${index + 1}`
            });
        });
        return titles;
    }
};

// Add service worker for offline support (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment the following lines if you create a service worker
        /*
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('📱 Service Worker registered successfully');
            })
            .catch((error) => {
                console.log('❌ Service Worker registration failed');
            });
        */
    });
}

// Additional utility functions
window.addEventListener('beforeunload', (e) => {
    // Optional: Save current slide position
    localStorage.setItem('presentationSlide', presentationController?.getCurrentSlide() || 1);
});

// Restore slide position on reload (optional)
document.addEventListener('DOMContentLoaded', () => {
    const savedSlide = localStorage.getItem('presentationSlide');
    if (savedSlide && presentationController) {
        const slideNumber = parseInt(savedSlide);
        if (slideNumber > 1) {
            setTimeout(() => {
                presentationController.goToSlide(slideNumber);
            }, 100);
        }
    }
});

// Presentation timer (optional feature)
class PresentationTimer {
    constructor() {
        this.startTime = null;
        this.slideStartTime = null;
        this.slideTimes = [];
    }
    
    start() {
        this.startTime = Date.now();
        this.slideStartTime = Date.now();
        console.log('⏱️ Presentation timer started');
    }
    
    nextSlide() {
        if (this.slideStartTime) {
            const slideTime = Date.now() - this.slideStartTime;
            this.slideTimes.push(slideTime);
            this.slideStartTime = Date.now();
        }
    }
    
    getTotalTime() {
        if (this.startTime) {
            return Date.now() - this.startTime;
        }
        return 0;
    }
    
    getSlideStats() {
        return {
            totalTime: this.getTotalTime(),
            slideTimes: this.slideTimes,
            averageSlideTime: this.slideTimes.reduce((a, b) => a + b, 0) / this.slideTimes.length
        };
    }
}

// Initialize timer
const presentationTimer = new PresentationTimer();

// Hook into slide changes for timing
const originalNextSlide = PresentationController.prototype.nextSlide;
const originalPreviousSlide = PresentationController.prototype.previousSlide;

PresentationController.prototype.nextSlide = function() {
    presentationTimer.nextSlide();
    originalNextSlide.call(this);
};

PresentationController.prototype.previousSlide = function() {
    presentationTimer.nextSlide();
    originalPreviousSlide.call(this);
};