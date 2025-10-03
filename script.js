// GSAP Animation Setup
gsap.registerPlugin(ScrollTrigger);

// DOM Elements
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const chatToggle = document.getElementById('chat-toggle');
const chatWindow = document.getElementById('chat-window');
const chatClose = document.getElementById('chat-close');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatMessages = document.getElementById('chat-messages');
const bookingForm = document.getElementById('booking-form');
const ctaButton = document.getElementById('cta-button');
const clearCanvas = document.getElementById('clear-canvas');
const paintCanvas = document.getElementById('paint-canvas');
const brushSize = document.getElementById('brush-size');
const colorOptions = document.querySelectorAll('.color-option');

// Navigation Toggle
navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    navToggle.classList.toggle('active');
});

// Close mobile menu when clicking on links
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    });
});

// Chat Widget
let isChatOpen = false;

chatToggle.addEventListener('click', () => {
    isChatOpen = !isChatOpen;
    chatWindow.classList.toggle('active', isChatOpen);
});

chatClose.addEventListener('click', () => {
    isChatOpen = false;
    chatWindow.classList.remove('active');
});

// Chat functionality
const chatResponses = [
    "Thank you for your interest! How can I help you today?",
    "We'd be happy to assist you with your Mitsubishi service needs.",
    "What type of service are you looking for?",
    "Would you like to schedule an appointment?",
    "Our team of experts is ready to help you!"
];

chatSend.addEventListener('click', sendMessage);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

function sendMessage() {
    const message = chatInput.value.trim();
    if (message) {
        addChatMessage(message, 'user');
        chatInput.value = '';
        
        // Simulate bot response
        setTimeout(() => {
            const response = chatResponses[Math.floor(Math.random() * chatResponses.length)];
            addChatMessage(response, 'bot');
        }, 1000);
    }
}

function addChatMessage(message, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${sender}`;
    messageDiv.innerHTML = `<p>${message}</p>`;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Paint Canvas Feature
let isDrawing = false;
let currentColor = '#E50914';
let currentBrushSize = 20;

const ctx = paintCanvas.getContext('2d');
ctx.lineCap = 'round';
ctx.lineJoin = 'round';

// Set canvas background
ctx.fillStyle = '#FFFFFF';
ctx.fillRect(0, 0, paintCanvas.width, paintCanvas.height);

// Mouse events for painting
paintCanvas.addEventListener('mousedown', startDrawing);
paintCanvas.addEventListener('mousemove', draw);
paintCanvas.addEventListener('mouseup', stopDrawing);
paintCanvas.addEventListener('mouseout', stopDrawing);

// Touch events for mobile
paintCanvas.addEventListener('touchstart', handleTouch);
paintCanvas.addEventListener('touchmove', handleTouch);
paintCanvas.addEventListener('touchend', stopDrawing);

function startDrawing(e) {
    isDrawing = true;
    const rect = paintCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ctx.beginPath();
    ctx.moveTo(x, y);
}

function draw(e) {
    if (!isDrawing) return;
    
    const rect = paintCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = currentBrushSize;
    ctx.lineTo(x, y);
    ctx.stroke();
}

function stopDrawing() {
    isDrawing = false;
    ctx.beginPath();
}

function handleTouch(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const mouseEvent = new MouseEvent(e.type === 'touchstart' ? 'mousedown' : 
                                    e.type === 'touchmove' ? 'mousemove' : 'mouseup', {
        clientX: touch.clientX,
        clientY: touch.clientY
    });
    paintCanvas.dispatchEvent(mouseEvent);
}

// Color selection
colorOptions.forEach(option => {
    option.addEventListener('click', () => {
        colorOptions.forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');
        currentColor = option.dataset.color;
    });
});

// Brush size control
brushSize.addEventListener('input', (e) => {
    currentBrushSize = e.target.value;
});

// Clear canvas
clearCanvas.addEventListener('click', () => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, paintCanvas.width, paintCanvas.height);
});

// Enhanced Booking Form with Validation and API Integration
bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(bookingForm);
    const data = Object.fromEntries(formData);
    
    // Client-side validation
    if (!validateBookingForm(data)) {
        return;
    }
    
    const submitButton = bookingForm.querySelector('.submit-button');
    const originalText = submitButton.querySelector('.button-text').textContent;
    
    // Show loading state
    submitButton.querySelector('.button-text').textContent = 'Booking...';
    submitButton.disabled = true;
    
    try {
        // Send booking data to backend
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                customer: {
                    name: data.name,
                    email: data.email,
                    phone: data.phone
                },
                vehicle: {
                    make: data['car-model'] === 'other' ? 'Other' : data['car-model'],
                    model: data['car-model'] === 'other' ? data['other-model'] || 'Unknown' : data['car-model']
                },
                service: {
                    type: data.service,
                    description: data.message || 'Service requested via website'
                },
                appointment: {
                    preferredDate: data.date,
                    preferredTime: 'anytime'
                }
            })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // Success
            submitButton.querySelector('.button-text').textContent = 'Booked Successfully!';
            showNotification('Booking confirmed! We\'ll contact you within 24 hours.', 'success');
            
            // Send confirmation email/SMS
            await sendBookingConfirmation(result.data.booking);
            
            // Reset form after delay
            setTimeout(() => {
                submitButton.querySelector('.button-text').textContent = originalText;
                submitButton.disabled = false;
                bookingForm.reset();
                setMinDate();
            }, 3000);
            
        } else {
            throw new Error(result.message || 'Booking failed');
        }
        
    } catch (error) {
        console.error('Booking error:', error);
        submitButton.querySelector('.button-text').textContent = 'Booking Failed';
        showNotification('Booking failed. Please try again or call us directly.', 'error');
        
        setTimeout(() => {
            submitButton.querySelector('.button-text').textContent = originalText;
            submitButton.disabled = false;
        }, 2000);
    }
});

// Form validation function
function validateBookingForm(data) {
    const errors = [];
    
    // Name validation
    if (!data.name || data.name.trim().length < 2) {
        errors.push('Please enter a valid name (at least 2 characters)');
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email || !emailRegex.test(data.email)) {
        errors.push('Please enter a valid email address');
    }
    
    // Phone validation
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!data.phone || !phoneRegex.test(data.phone.replace(/\s/g, ''))) {
        errors.push('Please enter a valid phone number');
    }
    
    // Car model validation
    if (!data['car-model']) {
        errors.push('Please select a car model');
    }
    
    // Service validation
    if (!data.service) {
        errors.push('Please select a service type');
    }
    
    // Date validation
    const selectedDate = new Date(data.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (!data.date || selectedDate < today) {
        errors.push('Please select a future date for your appointment');
    }
    
    // Show errors if any
    if (errors.length > 0) {
        showNotification(errors.join('<br>'), 'error');
        return false;
    }
    
    return true;
}

// Send booking confirmation
async function sendBookingConfirmation(booking) {
    try {
        // Send email confirmation
        await fetch('/api/bookings/send-confirmation', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ bookingId: booking._id })
        });
        
        // Send SMS if phone provided
        if (booking.customer.phone) {
            await fetch('/api/bookings/send-sms', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ bookingId: booking._id })
            });
        }
    } catch (error) {
        console.error('Confirmation sending failed:', error);
    }
}

// Set minimum date for booking form
function setMinDate() {
    const dateInput = document.getElementById('date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
}

// Real-time form validation
document.querySelectorAll('#booking-form input, #booking-form select').forEach(field => {
    field.addEventListener('blur', validateField);
    field.addEventListener('input', clearFieldError);
});

function validateField(e) {
    const field = e.target;
    const value = field.value.trim();
    
    // Remove existing error styling
    field.classList.remove('error');
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    
    let errorMessage = '';
    
    switch (field.name) {
        case 'name':
            if (value.length < 2) {
                errorMessage = 'Name must be at least 2 characters';
            }
            break;
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                errorMessage = 'Please enter a valid email address';
            }
            break;
        case 'phone':
            const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
            if (!phoneRegex.test(value.replace(/\s/g, ''))) {
                errorMessage = 'Please enter a valid phone number';
            }
            break;
        case 'date':
            const selectedDate = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (selectedDate < today) {
                errorMessage = 'Please select a future date';
            }
            break;
    }
    
    if (errorMessage) {
        field.classList.add('error');
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = errorMessage;
        field.parentNode.appendChild(errorDiv);
    }
}

function clearFieldError(e) {
    const field = e.target;
    field.classList.remove('error');
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
}

// CTA Button scroll to booking
ctaButton.addEventListener('click', () => {
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
});

// Advanced GSAP Particle Animation
function createParticles() {
    const particlesContainer = document.getElementById('particles');
    const particleCount = 80;
    
    // Clear existing particles
    particlesContainer.innerHTML = '';
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Random positioning
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const size = Math.random() * 4 + 1;
        const opacity = Math.random() * 0.8 + 0.2;
        
        particle.style.left = x + '%';
        particle.style.top = y + '%';
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.opacity = opacity;
        
        // Add different particle types
        if (Math.random() > 0.7) {
            particle.classList.add('particle-large');
        }
        if (Math.random() > 0.9) {
            particle.classList.add('particle-glow');
        }
        
        particlesContainer.appendChild(particle);
        
        // GSAP animation for each particle
        gsap.set(particle, {
            x: 0,
            y: 0,
            rotation: 0
        });
        
        // Create floating animation
        gsap.to(particle, {
            duration: Math.random() * 8 + 6,
            x: Math.random() * 100 - 50,
            y: Math.random() * 100 - 50,
            rotation: 360,
            ease: "none",
            repeat: -1,
            yoyo: true
        });
        
        // Add pulsing effect
        gsap.to(particle, {
            duration: Math.random() * 3 + 2,
            scale: Math.random() * 0.5 + 0.8,
            opacity: Math.random() * 0.6 + 0.4,
            ease: "power2.inOut",
            repeat: -1,
            yoyo: true
        });
    }
    
    // Create scroll-triggered particle effects
    ScrollTrigger.create({
        trigger: ".hero",
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
            const progress = self.progress;
            gsap.to(".particle", {
                duration: 0.3,
                y: progress * 50,
                ease: "power2.out"
            });
        }
    });
    
    // Mouse interaction with particles
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = (e.clientY / window.innerHeight) * 2 - 1;
        
        gsap.to(".particle", {
            duration: 1,
            x: mouseX * 20,
            y: mouseY * 20,
            ease: "power2.out"
        });
    });
}

// GSAP Animations
function initAnimations() {
    // Hero animations
    const tl = gsap.timeline();
    
    tl.from('.hero-logo', {
        duration: 1.5,
        y: 100,
        opacity: 0,
        ease: 'power3.out'
    })
    .from('.hero-description', {
        duration: 1,
        y: 50,
        opacity: 0,
        ease: 'power2.out'
    }, '-=0.5')
    .from('.cta-button', {
        duration: 0.8,
        y: 30,
        opacity: 0,
        ease: 'back.out(1.7)'
    }, '-=0.3')
    .from('.scroll-indicator', {
        duration: 0.5,
        y: 20,
        opacity: 0
    }, '-=0.2');

    // Logo SVG animation
    gsap.from('.logo-svg text', {
        duration: 1,
        strokeDasharray: 1000,
        strokeDashoffset: 1000,
        ease: 'power2.inOut'
    });

    // Testimonial hover micro-interactions
    document.querySelectorAll('.testimonial-card').forEach((card) => {
        card.addEventListener('mouseenter', () => {
            gsap.to(card, { duration: 0.25, y: -6, boxShadow: '0 12px 24px rgba(229,9,20,0.20)' });
        });
        card.addEventListener('mouseleave', () => {
            gsap.to(card, { duration: 0.25, y: 0, boxShadow: '0 8px 16px rgba(0,0,0,0.2)' });
        });
    });

    // Service cards animation
    gsap.from('.service-card', {
        duration: 0.8,
        y: 100,
        opacity: 0,
        stagger: 0.2,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: '.services-grid',
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse'
        }
    });

    // About section animation
    gsap.from('.about-text', {
        duration: 1,
        x: -100,
        opacity: 0,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: '.about-content',
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse'
        }
    });

    gsap.from('.about-image', {
        duration: 1,
        x: 100,
        opacity: 0,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: '.about-content',
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse'
        }
    });

    // Testimonials animation
    gsap.from('.testimonial-card', {
        duration: 0.8,
        y: 60,
        opacity: 0,
        rotateX: -10,
        transformOrigin: 'top center',
        stagger: 0.15,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: '.testimonials-container',
            start: 'top 85%',
            toggleActions: 'play none none reverse'
        }
    });

    // Stats animation
    gsap.from('.stat-number', {
        duration: 1.5,
        textContent: 0,
        ease: 'power2.out',
        snap: { textContent: 1 },
        stagger: 0.2,
        scrollTrigger: {
            trigger: '.stats-grid',
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse'
        }
    });

    // Footer line animation
    gsap.from('.footer-line', {
        duration: 2,
        scaleX: 0,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: '.footer',
            start: 'top 90%',
            end: 'bottom 10%',
            toggleActions: 'play none none reverse'
        }
    });

    // Navbar background on scroll
    ScrollTrigger.create({
        start: 'top -80',
        end: 99999,
        toggleClass: {className: 'scrolled', targets: '.navbar'}
    });
}

// Enhanced Service card hover effects with 3D transforms
document.querySelectorAll('.service-card').forEach((card, index) => {
    const icon = card.querySelector('.service-icon');
    const title = card.querySelector('.service-title');
    const description = card.querySelector('.service-description');
    const hoverLine = card.querySelector('.service-hover-line');
    
    // Set initial 3D perspective
    gsap.set(card, {
        transformPerspective: 1000,
        transformOrigin: "center center"
    });
    
    card.addEventListener('mouseenter', () => {
        // Main card animation
        gsap.to(card, {
            duration: 0.4,
            y: -15,
            scale: 1.05,
            rotationX: 5,
            rotationY: 5,
            boxShadow: "0 20px 40px rgba(229, 9, 20, 0.3)",
            ease: 'power2.out'
        });
        
        // Icon animation
        gsap.to(icon, {
            duration: 0.3,
            scale: 1.2,
            rotation: 360,
            color: "#E50914",
            ease: 'back.out(1.7)'
        });
        
        // Title animation
        gsap.to(title, {
            duration: 0.3,
            y: -5,
            color: "#E50914",
            ease: 'power2.out'
        });
        
        // Description animation
        gsap.to(description, {
            duration: 0.3,
            y: -3,
            color: "#FFFFFF",
            ease: 'power2.out'
        });
        
        // Hover line animation
        gsap.to(hoverLine, {
            duration: 0.4,
            width: "100%",
            ease: 'power2.out'
        });
        
        // Add glow effect
        gsap.to(card, {
            duration: 0.3,
            borderColor: "#E50914",
            ease: 'power2.out'
        });
    });
    
    card.addEventListener('mouseleave', () => {
        // Reset all animations
        gsap.to(card, {
            duration: 0.4,
            y: 0,
            scale: 1,
            rotationX: 0,
            rotationY: 0,
            boxShadow: "0 8px 16px rgba(0, 0, 0, 0.2)",
            borderColor: "rgba(192, 192, 192, 0.1)",
            ease: 'power2.out'
        });
        
        gsap.to(icon, {
            duration: 0.3,
            scale: 1,
            rotation: 0,
            color: "#E50914",
            ease: 'power2.out'
        });
        
        gsap.to(title, {
            duration: 0.3,
            y: 0,
            color: "#FFFFFF",
            ease: 'power2.out'
        });
        
        gsap.to(description, {
            duration: 0.3,
            y: 0,
            color: "#C0C0C0",
            ease: 'power2.out'
        });
        
        gsap.to(hoverLine, {
            duration: 0.3,
            width: "0%",
            ease: 'power2.out'
        });
    });
    
    // Add staggered entrance animation
    gsap.from(card, {
        duration: 0.8,
        y: 100,
        opacity: 0,
        rotationX: -30,
        ease: 'power2.out',
        delay: index * 0.1,
        scrollTrigger: {
            trigger: card,
            start: 'top 90%',
            end: 'bottom 10%',
            toggleActions: 'play none none reverse'
        }
    });
});

// Button hover effects
document.querySelectorAll('.cta-button, .submit-button').forEach(button => {
    button.addEventListener('mouseenter', () => {
        gsap.to(button, {
            duration: 0.3,
            scale: 1.05,
            ease: 'power2.out'
        });
    });
    
    button.addEventListener('mouseleave', () => {
        gsap.to(button, {
            duration: 0.3,
            scale: 1,
            ease: 'power2.out'
        });
    });
});

// Social links animation
document.querySelectorAll('.social-link').forEach(link => {
    link.addEventListener('mouseenter', () => {
        gsap.to(link, {
            duration: 0.3,
            y: -3,
            rotation: 5,
            ease: 'power2.out'
        });
    });
    
    link.addEventListener('mouseleave', () => {
        gsap.to(link, {
            duration: 0.3,
            y: 0,
            rotation: 0,
            ease: 'power2.out'
        });
    });

    // Click handlers for functional behavior
    link.addEventListener('click', (e) => {
        const platform = link.dataset.platform;
        if (!platform) return;
        e.preventDefault();

        const fbUrl = (window.SOCIAL_CONFIG && window.SOCIAL_CONFIG.FACEBOOK_URL) || 'https://facebook.com/3diamondmitsubishi';
        const waNumber = (window.SOCIAL_CONFIG && window.SOCIAL_CONFIG.WHATSAPP_NUMBER) || '254702234887';
        const waMessage = encodeURIComponent((window.SOCIAL_CONFIG && window.SOCIAL_CONFIG.WHATSAPP_MESSAGE) || "Hello! I'm interested in your Mitsubishi services.");
        const emailTo = (window.SOCIAL_CONFIG && window.SOCIAL_CONFIG.EMAIL_TO) || 'info@3diamond.com';
        const emailSubject = encodeURIComponent((window.SOCIAL_CONFIG && window.SOCIAL_CONFIG.EMAIL_SUBJECT) || 'Service Inquiry - 3Diamond Mitsubishi');
        const emailBody = encodeURIComponent((window.SOCIAL_CONFIG && window.SOCIAL_CONFIG.EMAIL_BODY) || 'Hello,\n\nI would like to know more about your services.');

        let href = '#';
        if (platform === 'facebook') {
            href = fbUrl;
        } else if (platform === 'whatsapp') {
            href = `https://wa.me/${waNumber}?text=${waMessage}`;
        } else if (platform === 'email') {
            href = `mailto:${emailTo}?subject=${emailSubject}&body=${emailBody}`;
        }

        // Open link
        if (platform === 'email') {
            window.location.href = href;
        } else {
            window.open(href, '_blank', 'noopener');
        }

        // Log interaction (optional)
        fetch('/api/analytics/track', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: `${platform}_click`, source: 'footer_social', timestamp: new Date().toISOString() })
        }).catch(()=>{});
    });
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            gsap.to(window, {
                duration: 1,
                scrollTo: {
                    y: target,
                    offsetY: 80
                },
                ease: 'power2.inOut'
            });
        }
    });
});

// Intersection Observer for fade-in animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

// Observe elements for fade-in animation
document.querySelectorAll('.service-card, .testimonial-card, .stat-item, .gallery-item').forEach(el => {
    el.classList.add('fade-in');
    observer.observe(el);
});

// Parallax effect for hero background
gsap.to('.hero-background', {
    yPercent: -50,
    ease: 'none',
    scrollTrigger: {
        trigger: '.hero',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
    }
});

// Gallery GSAP staggered fade-in
gsap.utils.toArray('.gallery-item').forEach((item) => {
    gsap.from(item, {
        duration: 0.8,
        y: 30,
        opacity: 0,
        ease: 'power2.out',
        scrollTrigger: {
            trigger: item,
            start: 'top 85%'
        }
    });
});

// Roadmap car movement
if (document.querySelector('.road')) {
    const car = document.querySelector('.car-icon');
    const road = document.querySelector('.road');
    gsap.to(car, {
        yPercent: 300,
        ease: 'none',
        scrollTrigger: {
            trigger: road,
            start: 'top center',
            end: 'bottom center',
            scrub: true
        }
    });

    // Stop cards pop-in
    gsap.utils.toArray('.road .stop').forEach((stop, i) => {
        gsap.from(stop, {
            duration: 0.6,
            y: 40,
            opacity: 0,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: stop,
                start: 'top 85%'
            }
        });
        stop.addEventListener('click', () => {
            const target = stop.getAttribute('data-target');
            const el = document.querySelector(target);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// Interactive car diagram hotspots
const hotspotTooltip = document.getElementById('hotspot-tooltip');
const hotspotMessages = {
    engine: 'Engine services: diagnostics, repair, tuning.',
    wheels: 'Wheel and tire services: balancing, alignment, replacements.',
    brakes: 'Brake services: pads, rotors, performance upgrades.',
    interior: 'Interior services: detailing, electronics, custom trims.'
};

document.querySelectorAll('.hotspot').forEach(h => {
    h.addEventListener('mouseenter', () => {
        const part = h.dataset.part;
        hotspotTooltip.textContent = hotspotMessages[part] || 'Vehicle service information';
        gsap.to(h, { duration: 0.2, scale: 1.2, ease: 'power2.out' });
    });
    h.addEventListener('mouseleave', () => {
        hotspotTooltip.textContent = '';
        gsap.to(h, { duration: 0.2, scale: 1, ease: 'power2.out' });
    });
    h.addEventListener('click', () => {
        const part = h.dataset.part;
        // Navigate to Services and highlight
        const services = document.getElementById('services');
        if (services) {
            services.scrollIntoView({ behavior: 'smooth' });
            gsap.fromTo(services, { boxShadow: '0 0 0px rgba(229,9,20,0)' }, { duration: 1, boxShadow: '0 0 30px rgba(229,9,20,0.5)', yoyo: true, repeat: 1 });
        }
        hotspotTooltip.textContent = hotspotMessages[part] || '';
    });
});

// Accessible FAQ accordion
document.querySelectorAll('.accordion-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        // Close others
        document.querySelectorAll('.accordion-trigger').forEach(b => b.setAttribute('aria-expanded', 'false'));
        btn.setAttribute('aria-expanded', String(!expanded));
    });
    btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            btn.click();
        }
    });
});

// Floating Action Buttons
const fabMain = document.getElementById('fab-main');
const fabCall = document.getElementById('fab-call');
const fabWhatsapp = document.getElementById('fab-whatsapp');
const fabEmail = document.getElementById('fab-email');
const fabTop = document.getElementById('fab-top');

let isFabOpen = false;

// FAB Toggle
fabMain.addEventListener('click', () => {
    isFabOpen = !isFabOpen;
    fabMain.classList.toggle('active');
    
    if (isFabOpen) {
        // Animate FABs out
        gsap.to(fabCall, {
            duration: 0.3,
            y: -70,
            scale: 1,
            opacity: 1,
            ease: 'back.out(1.7)',
            delay: 0.1
        });
        gsap.to(fabWhatsapp, {
            duration: 0.3,
            y: -140,
            scale: 1,
            opacity: 1,
            ease: 'back.out(1.7)',
            delay: 0.2
        });
        gsap.to(fabEmail, {
            duration: 0.3,
            y: -210,
            scale: 1,
            opacity: 1,
            ease: 'back.out(1.7)',
            delay: 0.3
        });
        gsap.to(fabTop, {
            duration: 0.3,
            y: -280,
            scale: 1,
            opacity: 1,
            ease: 'back.out(1.7)',
            delay: 0.4
        });
    } else {
        // Animate FABs in
        gsap.to([fabCall, fabWhatsapp, fabEmail, fabTop], {
            duration: 0.3,
            y: 0,
            scale: 0,
            opacity: 0,
            ease: 'back.in(1.7)',
            stagger: 0.05
        });
    }
});

// Enhanced FAB Actions with Analytics
fabCall.addEventListener('click', () => {
    // Track phone call interaction
    trackInteraction('phone_call', 'fab');
    window.open('tel:+254702234887', '_self');
});

fabWhatsapp.addEventListener('click', () => {
    // Track WhatsApp interaction
    trackInteraction('whatsapp_click', 'fab');
    const message = encodeURIComponent('Hello! I\'m interested in your Mitsubishi services. Can you help me?');
    window.open(`https://wa.me/254702234887?text=${message}`, '_blank');
});

fabEmail.addEventListener('click', () => {
    // Track email interaction
    trackInteraction('email_click', 'fab');
    const subject = encodeURIComponent('Service Inquiry - 3Diamond Mitsubishi');
    const body = encodeURIComponent('Hello,\n\nI\'m interested in your automotive services. Please contact me with more information.\n\nThank you!');
    window.open(`mailto:info@3diamond.com?subject=${subject}&body=${body}`, '_self');
});

fabTop.addEventListener('click', () => {
    gsap.to(window, {
        duration: 1,
        scrollTo: { y: 0 },
        ease: 'power2.inOut'
    });
    // Close FAB menu
    if (isFabOpen) {
        fabMain.click();
    }
});

// Show/hide back to top button based on scroll
window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
        gsap.to(fabTop, {
            duration: 0.3,
            opacity: 1,
            scale: 1,
            ease: 'power2.out'
        });
    } else {
        gsap.to(fabTop, {
            duration: 0.3,
            opacity: 0,
            scale: 0,
            ease: 'power2.out'
        });
    }
});

// Video hover and touch controls for all gallery videos
function setupVideoControls() {
    const videos = document.querySelectorAll('.gallery-video video');
    
    videos.forEach(video => {
        const overlay = video.parentElement.querySelector('.video-overlay');
        let isPlaying = false;
        let playTimeout;
        let hoverTimeout;
        
        if (video && overlay) {
            // Ensure video is visible and properly configured
            video.style.display = 'block';
            video.style.width = '100%';
            video.style.height = 'auto';
            
            // Video event listeners
            video.addEventListener('loadedmetadata', () => {
                video.muted = true;
                video.volume = 0;
            });
            
            video.addEventListener('canplay', () => {
                video.muted = true;
                video.volume = 0;
            });
            
            video.addEventListener('timeupdate', () => {
                // Stop video after 15 seconds for mechanical video
                if (video.id === 'mechanical-video' && video.currentTime >= 15) {
                    video.pause();
                    video.currentTime = 0;
                    overlay.classList.remove('hidden');
                    isPlaying = false;
                }
            });
            
            video.addEventListener('play', () => {
                video.muted = true;
                video.volume = 0;
                overlay.classList.add('hidden');
                isPlaying = true;
            });
            
            video.addEventListener('pause', () => {
                overlay.classList.remove('hidden');
                isPlaying = false;
            });
            
            // Auto-play on hover/touch
            const playVideo = () => {
                if (!isPlaying) {
                    video.play().catch(e => {
                        console.log('Autoplay prevented');
                        overlay.classList.remove('hidden');
                    });
                }
            };
            
            const pauseVideo = () => {
                if (isPlaying) {
                    video.pause();
                    isPlaying = false;
                }
            };
            
            // Desktop hover events
            overlay.addEventListener('mouseenter', () => {
                hoverTimeout = setTimeout(playVideo, 200); // Quick response to hover
            });
            
            overlay.addEventListener('mouseleave', () => {
                if (hoverTimeout) {
                    clearTimeout(hoverTimeout);
                }
                if (video.id !== 'mechanical-video') {
                    // For non-mechanical videos, pause when mouse leaves
                    setTimeout(pauseVideo, 500); // Small delay before pausing
                }
            });
            
            // Touch events for mobile
            overlay.addEventListener('touchstart', (e) => {
                e.preventDefault();
                playVideo();
            });
            
            // Video container hover events (for better mobile experience)
            const videoContainer = video.parentElement;
            videoContainer.addEventListener('mouseenter', () => {
                if (!isPlaying) {
                    playTimeout = setTimeout(playVideo, 200);
                }
            });
            
            videoContainer.addEventListener('mouseleave', () => {
                if (playTimeout) {
                    clearTimeout(playTimeout);
                }
                if (video.id !== 'mechanical-video') {
                    setTimeout(pauseVideo, 500);
                }
            });
            
            // Click events (desktop and mobile)
            overlay.addEventListener('click', (e) => {
                e.preventDefault();
                if (isPlaying) {
                    pauseVideo();
                } else {
                    playVideo();
                }
            });
            
            // Video click to pause/play
            video.addEventListener('click', () => {
                if (isPlaying) {
                    pauseVideo();
                } else {
                    playVideo();
                }
            });
            
            // Fallback: ensure video is visible
            setTimeout(() => {
                if (video) {
                    video.style.display = 'block';
                    video.style.visibility = 'visible';
                }
            }, 100);
        }
    });
}

// Theme Toggle Functionality
const themeToggle = document.getElementById('theme-toggle');
let isDarkTheme = localStorage.getItem('theme') === 'dark' || 
                  (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);

// Initialize theme
function initializeTheme() {
    document.documentElement.setAttribute('data-theme', isDarkTheme ? 'dark' : 'light');
    themeToggle.innerHTML = isDarkTheme ? 
        `<svg width="24" height="24" viewBox="0 0 24 24">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>` : 
        `<svg width="24" height="24" viewBox="0 0 24 24">
            <path d="M12 2v2m0 16v2M4 12H2m20 0h-2m-2.05-6.95L19.07 4m-14.14 0l1.12 1.12M4 20l1.12-1.12m14.14 0L18.07 20"/>
        </svg>`;
}

// Toggle theme
themeToggle.addEventListener('click', () => {
    isDarkTheme = !isDarkTheme;
    document.documentElement.setAttribute('data-theme', isDarkTheme ? 'dark' : 'light');
    localStorage.setItem('theme', isDarkTheme ? 'dark' : 'light');
    
    // Update icon with animation
    gsap.to(themeToggle, { duration: 0.3, rotation: 180, ease: 'power2.out' });
    setTimeout(() => {
        themeToggle.innerHTML = isDarkTheme ? 
            `<svg width="24" height="24" viewBox="0 0 24 24">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>` : 
            `<svg width="24" height="24" viewBox="0 0 24 24">
                <path d="M12 2v2m0 16v2M4 12H2m20 0h-2m-2.05-6.95L19.07 4m-14.14 0l1.12 1.12M4 20l1.12-1.12m14.14 0L18.07 20"/>
            </svg>`;
        gsap.to(themeToggle, { duration: 0.3, rotation: 0, ease: 'power2.out' });
    }, 150);
});

// Notification System
function showNotification(message, type = 'info', duration = 5000) {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notif => notif.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">
                ${type === 'success' ? '✓' : type === 'error' ? '✗' : type === 'warning' ? '⚠' : 'ℹ'}
            </span>
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    gsap.fromTo(notification, 
        { y: -100, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.7)' }
    );
    
    // Auto remove
    setTimeout(() => {
        removeNotification(notification);
    }, duration);
    
    // Manual close
    notification.querySelector('.notification-close').addEventListener('click', () => {
        removeNotification(notification);
    });
}

function removeNotification(notification) {
    gsap.to(notification, {
        y: -100,
        opacity: 0,
        duration: 0.3,
        ease: 'back.in(1.7)',
        onComplete: () => notification.remove()
    });
}

// Analytics tracking
function trackInteraction(action, source = 'unknown') {
    // Send analytics data to backend
    fetch('/api/analytics/track', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            action,
            source,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        })
    }).catch(error => {
        console.log('Analytics tracking failed:', error);
    });
}

// Enhanced Chat Widget with AI-like responses
const chatResponses = {
    greeting: [
        "Hello! Welcome to 3Diamond Mitsubishi. How can I assist you today?",
        "Hi there! I'm here to help with your automotive service needs.",
        "Welcome! What type of service are you looking for?"
    ],
    services: [
        "We offer expert repairs, diagnostics, customization, and maintenance for Mitsubishi and other vehicles.",
        "Our services include engine repair, brake service, wheel alignment, custom modifications, and more.",
        "We specialize in Mitsubishi vehicles but also service Toyota, VW, and other makes."
    ],
    booking: [
        "You can book an appointment by filling out our booking form or calling us at +254 702 234 887.",
        "To schedule a service, please provide your vehicle details and preferred appointment time.",
        "We'll contact you within 24 hours to confirm your appointment."
    ],
    location: [
        "We're located at 123 Adams Ave, Nairobi City. Easy to find and with plenty of parking!",
        "Our workshop is conveniently located in Nairobi with full service facilities.",
        "Come visit us at our modern facility in Nairobi for all your automotive needs."
    ],
    hours: [
        "We're open Monday to Friday 8 AM - 6 PM, Saturday 9 AM - 4 PM. Closed Sundays.",
        "Our operating hours are 8 AM to 6 PM weekdays, 9 AM to 4 PM Saturdays.",
        "Visit us during business hours: Mon-Fri 8-6, Sat 9-4."
    ]
};

function getChatResponse(userMessage) {
    const message = userMessage.toLowerCase();
    
    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
        return chatResponses.greeting[Math.floor(Math.random() * chatResponses.greeting.length)];
    }
    if (message.includes('service') || message.includes('repair') || message.includes('fix')) {
        return chatResponses.services[Math.floor(Math.random() * chatResponses.services.length)];
    }
    if (message.includes('book') || message.includes('appointment') || message.includes('schedule')) {
        return chatResponses.booking[Math.floor(Math.random() * chatResponses.booking.length)];
    }
    if (message.includes('location') || message.includes('address') || message.includes('where')) {
        return chatResponses.location[Math.floor(Math.random() * chatResponses.location.length)];
    }
    if (message.includes('hour') || message.includes('open') || message.includes('time')) {
        return chatResponses.hours[Math.floor(Math.random() * chatResponses.hours.length)];
    }
    if (message.includes('price') || message.includes('cost') || message.includes('how much')) {
        return "Pricing varies by service type. Please contact us for a detailed quote based on your specific needs.";
    }
    
    // Default responses
    const defaults = [
        "That's a great question! Let me connect you with our service team.",
        "I'd be happy to help! Could you provide more details about what you need?",
        "Our team of experts can assist with that. Would you like to schedule a consultation?",
        "For detailed information, I recommend speaking with our service advisors directly.",
        "That's something our experienced technicians can help with. Contact us for assistance!"
    ];
    
    return defaults[Math.floor(Math.random() * defaults.length)];
}

// Enhanced sendMessage function
function sendMessage() {
    const message = chatInput.value.trim();
    if (message) {
        addChatMessage(message, 'user');
        chatInput.value = '';
        
        // Track chat interaction
        trackInteraction('chat_message', 'widget');
        
        // Get AI-like response
        setTimeout(() => {
            const response = getChatResponse(message);
            addChatMessage(response, 'bot');
        }, 1000 + Math.random() * 1000); // Simulate typing delay
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    createParticles();
    initAnimations();
    setupVideoControls();
    setMinDate();
    // Fetch social config
    fetch('/api/social/config')
        .then(r => r.json())
        .then(cfg => { window.SOCIAL_CONFIG = cfg; })
        .catch(()=>{});
    
    // Initialize FABs as hidden
    gsap.set([fabCall, fabWhatsapp, fabEmail, fabTop], {
        y: 0,
        scale: 0,
        opacity: 0
    });
    
    // Track page visit
    trackInteraction('page_visit', 'website');
});

// Performance optimization: Throttle scroll events
let ticking = false;

function updateOnScroll() {
    // Add any scroll-based updates here
    ticking = false;
}

window.addEventListener('scroll', () => {
    if (!ticking) {
        requestAnimationFrame(updateOnScroll);
        ticking = true;
    }
});

// Resize handler for canvas
window.addEventListener('resize', () => {
    // Maintain canvas aspect ratio on resize
    const canvas = document.getElementById('paint-canvas');
    const container = canvas.parentElement;
    const containerWidth = container.clientWidth - 32; // Account for padding
    const aspectRatio = 600 / 400;
    
    if (containerWidth < 600) {
        canvas.width = containerWidth;
        canvas.height = containerWidth / aspectRatio;
    }
});

// Add loading animation
window.addEventListener('load', () => {
    gsap.from('body', {
        duration: 0.5,
        opacity: 0,
        ease: 'power2.out'
    });
});