// Atalaya Studio - Main JavaScript optimizado
// Mejoras: IntersectionObserver, debounce scroll, lazy testimonials, error boundaries

import { 
    getTestimonials, 
    submitContactForm, 
    toggleDarkMode, 
    saveUserPreference, 
    loadUserPreference 
} from './api.js';

// Utilidades de performance
const debounce = (func, wait) => {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
};

const observerOptions = {
    rootMargin: '50px',
    threshold: 0.1
};

// Inicialización lazy
let testimonialsLoaded = false;
let servicesObserver = null;
let scrollHandler = null;

// Initialize theme (async safe)
const initTheme = async () => {
    try {
        const isDarkMode = loadUserPreference('darkMode', false);
        document.body.classList.toggle('dark-mode', isDarkMode);
        return isDarkMode;
    } catch (e) {
        console.warn('Theme init error:', e);
        return false;
    }
};

// DOM ready check
const ready = (fn) => {
    if (document.readyState !== 'loading') {
        fn();
    } else {
        document.addEventListener('DOMContentLoaded', fn);
    }
};

ready(async () => {
    const isDarkMode = await initTheme();
    
    // User greeting (optimized)
    renderGreeting();
    
    // Theme toggle
    initThemeToggle(isDarkMode);
    
    // Navbar scroll (debounced)
    initNavbarScroll();
    
    // Smooth scroll anchors
    initSmoothScroll();
    
    // Form handling
    initContactForm();
    
    // Service tracking (IntersectionObserver)
    initServiceTracking();
    
    // Lazy testimonials
    initLazyTestimonials();
});

function renderGreeting() {
    const heroContent = document.querySelector('.hero .hero-content');
    if (!heroContent) return;

    const name = loadUserPreference('userName', '');
    if (name) {
        let greeting = document.getElementById('user-greeting');
        if (!greeting) {
            greeting = document.createElement('div');
            greeting.id = 'user-greeting';
            greeting.className = 'mb-3 text-muted user-greeting';
            greeting.textContent = `¡Hola de nuevo, ${name}!`;
            heroContent.insertBefore(greeting, heroContent.firstChild);
        }
    }
}

function initThemeToggle(isDarkMode) {
    const themeToggle = document.getElementById('theme-toggle');
    if (!themeToggle) return;

    updateThemeIcon(themeToggle, isDarkMode);
    
    themeToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const newMode = toggleDarkMode();
        updateThemeIcon(themeToggle, newMode);
        
        // Microinteracción optimizada
        themeToggle.animate([
            { transform: 'scale(0.95) rotate(180deg)', offset: 0.1 },
            { transform: 'scale(1) rotate(360deg)', offset: 1 }
        ], { duration: 200, fill: 'forwards' });
    });
}

function updateThemeIcon(toggleEl, isDark) {
    const icon = toggleEl.querySelector('i');
    if (icon) {
        icon.className = isDark ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
        toggleEl.title = isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
    }
}

function initNavbarScroll() {
    const navbar = document.getElementById('main-navbar');
    if (!navbar) return;

    let lastScrollTop = 0;
    scrollHandler = debounce(() => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Hide/show navbar
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            navbar.style.transform = 'translateY(-100%)';
        } else {
            navbar.style.transform = 'translateY(0)';
        }
        lastScrollTop = scrollTop;
        
        // Scrolled state
        navbar.classList.toggle('scrolled', scrollTop > 50);
    }, 10);

    window.addEventListener('scroll', scrollHandler, { passive: true });
}

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = anchor.getAttribute('href').substring(1);
            const target = document.getElementById(targetId);
            if (target) {
                target.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start' 
                });
            }
        });
    });
}

function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (!validateForm(form)) return;
        
        const formData = getFormData(form);
        await handleFormSubmit(formData, submitBtn);
    });

    // Real-time validation
    form.querySelectorAll('input[required], textarea[required], input[type="checkbox"][required]').forEach(field => {
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => clearFieldError(field));
    });
}

function validateForm(form) {
    let isValid = true;
    form.querySelectorAll('[required]').forEach(field => {
        if (!validateField(field)) isValid = false;
    });
    return isValid;
}

function validateField(field) {
    const value = field.value?.trim();
    const isCheckbox = field.type === 'checkbox';
    
    if (isCheckbox ? !field.checked : (!value || value.length < (field.minLength || 2))) {
        field.classList.add('is-invalid');
        field.classList.remove('is-valid');
        return false;
    }
    
    field.classList.add('is-valid');
    field.classList.remove('is-invalid');
    return true;
}

function clearFieldError(field) {
    field.classList.remove('is-invalid');
}

function getFormData(form) {
    const formData = new FormData(form);
    return Object.fromEntries(formData.entries());
}

async function handleFormSubmit(formData, submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Enviando...';
    
    try {
        const response = await submitContactForm(formData);
        
        saveUserPreference('userName', formData.name);
        renderGreeting();
        
        showSuccessMessage();
        form.reset();
        form.querySelectorAll('input, textarea').forEach(field => {
            field.classList.remove('is-valid', 'is-invalid');
        });
    } catch (error) {
        console.error('Form submit error:', error);
        submitBtn.textContent = 'Error. Reintentar';
        setTimeout(() => {
            submitBtn.textContent = 'Enviar mensaje';
            submitBtn.disabled = false;
        }, 2000);
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Enviar mensaje';
    }
}

function showSuccessMessage() {
    const successEl = document.getElementById('form-success');
    if (successEl) {
        successEl.classList.add('show');
        setTimeout(() => successEl.classList.remove('show'), 5000);
    }
}

function initServiceTracking() {
    const serviceCards = document.querySelectorAll('.servicio-card');
    if (!serviceCards.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const title = entry.target.querySelector('.card-title')?.textContent?.trim();
                if (title) trackServiceView(title);
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    serviceCards.forEach(card => observer.observe(card));
}

function trackServiceView(serviceName) {
    try {
        const services = loadUserPreference('lastServices', []);
        const next = [serviceName, ...services.filter(s => s !== serviceName)].slice(0, 3);
        saveUserPreference('lastServices', next);
    } catch (e) {
        console.warn('Service tracking error:', e);
    }
}

function initLazyTestimonials() {
    const grid = document.getElementById('testimonials-grid');
    const loader = document.getElementById('testimonials-loader');
    
    if (!grid || !loader || testimonialsLoaded) return;

    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            loadTestimonials(grid, loader);
            observer.disconnect();
        }
    }, { rootMargin: '20px' });

    observer.observe(loader);
}

async function loadTestimonials(grid, loader) {
    testimonialsLoaded = true;
    loader.style.display = 'none';
    
    try {
        const testimonials = await getTestimonials();
        testimonials.forEach(t => {
            const article = document.createElement('article');
            article.className = 'testimonio';
            article.setAttribute('role', 'article');
            
            const initials = t.autor.split(' ').map(n => n[0]).join('').toUpperCase();
            
            article.innerHTML = `
                <blockquote>${t.texto}</blockquote>
                <cite>
                    <div class="avatar" aria-hidden="true">${initials}</div>
                    <div>
                        <strong>${t.autor}</strong>
                        <span>${t.cargo}</span>
                    </div>
                </cite>
            `;
            
            grid.appendChild(article);
        });
    } catch (error) {
        console.error('Testimonials load error:', error);
        loader.innerHTML = '<p aria-label="Error">Error al cargar testimonios. Recarga la página.</p>';
    }
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (scrollHandler) window.removeEventListener('scroll', scrollHandler);
});

console.log('Atalaya Studio JS optimizado cargado');

