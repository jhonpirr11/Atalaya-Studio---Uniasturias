// Atalaya Studio - Main JavaScript
import { getTestimonials, submitContactForm, toggleDarkMode, saveUserPreference, loadUserPreference } from './api.js';

// Initialize theme
const isDarkMode = loadUserPreference('darkMode', false);
document.body.classList.toggle('dark-mode', isDarkMode);

// Cargar preferencias de usuario nombre
const savedName = loadUserPreference('userName', '');

const nameInput = document.getElementById('name');
if (savedName && nameInput) {
    nameInput.value = savedName;
}

function renderRecentServices() {
    const container = document.getElementById('recent-services');
    if (!container) return;

    const services = loadUserPreference('lastServices', []);
    if (!services.length) {
        container.textContent = 'Explora nuestros servicios para descubrir lo que podemos hacer por ti.';
        return;
    }

    container.innerHTML = `Últimos servicios vistos: <strong>${services.join(' · ')}</strong>`;
}

function trackServiceView(serviceName) {
    const current = loadUserPreference('lastServices', []);
    const next = [serviceName, ...current.filter(s => s !== serviceName)].slice(0, 3);
    saveUserPreference('lastServices', next);
    renderRecentServices();
}

function renderGreeting() {
    const heroContent = document.querySelector('.hero .hero-content');
    if (!heroContent) return;

    let greeting = document.getElementById('user-greeting');
    if (!greeting) {
        greeting = document.createElement('div');
        greeting.id = 'user-greeting';
        greeting.className = 'mb-3 text-muted';
        heroContent.insertBefore(greeting, heroContent.firstChild);
    }

    const name = loadUserPreference('userName', '');
    greeting.textContent = name ? `¡Bienvenido de nuevo, ${name}!` : 'Bienvenido a Atalaya Studio.';

    // validar que exista el contenedor de servicios vistos
    let recent = document.getElementById('recent-services');
    if (!recent) {
        recent = document.createElement('div');
        recent.id = 'recent-services';
        recent.className = 'text-secondary small mb-3';
        greeting.insertAdjacentElement('afterend', recent);
    }

    renderRecentServices();
}

renderGreeting();

// boton de toggle de tema
const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
    updateThemeIcon(isDarkMode);
    themeToggle.addEventListener('click', () => {
        console.log('Botón presionado');
        const newMode = toggleDarkMode();
        updateThemeIcon(newMode);
        
        
        // Microinteracción
        themeToggle.style.transform = 'scale(0.95) rotate(180deg)';
        setTimeout(() => {
            themeToggle.style.transform = '';
        }, 200);
    });
}

function updateThemeIcon(isDark) {
    const icon = themeToggle.querySelector('i');
    if (isDark) {
        icon.className = 'bi bi-sun-fill';
        themeToggle.title = 'Cambiar a modo claro';
    } else {
        icon.className = 'bi bi-moon-stars-fill';
        themeToggle.title = 'Cambiar a modo oscuro';
    }
}

// Navbar Bootstrap con efectos
const navbar = document.getElementById('main-navbar');

// Navbar scroll effect
let lastScrollTop = 0;
window.addEventListener('scroll', () => {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    if (scrollTop > lastScrollTop && scrollTop > 100) {
        navbar.style.transform = 'translateY(-100%)';
    } else {
        navbar.style.transform = 'translateY(0)';
    }
    lastScrollTop = scrollTop;
    
    // Navbar scrolled class
    if (scrollTop > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Navbar Bootstrap usa data-bs-toggle, no necesita JS manual
// Pero añadimos smooth scroll mejorado para todos los links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Formulario de contacto con microinteracciones
const formulario = document.getElementById('contact-form');

if (formulario) {
    // Ripple effect en botón submit
    const submitBtn = formulario.querySelector('button[type="submit"]');
    submitBtn.addEventListener('click', function(e) {
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = '';
        }, 150);
    });

    formulario.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Validar campos
        const nombre = document.getElementById('name');
        const email = document.getElementById('email');
        const mensaje = document.getElementById('message');
        const privacidad = document.getElementById('privacy');
        
        let valido = true;
        
        if (!nombre.value.trim() || nombre.value.trim().length < 2) {
            nombre.classList.add('invalid');
            nombre.classList.remove('valid');
            nombre.style.animation = 'shake 0.5s';
            valido = false;
        } else {
            nombre.classList.remove('invalid');
            nombre.classList.add('valid');
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.value.trim() || !emailRegex.test(email.value)) {
            email.classList.add('invalid');
            email.classList.remove('valid');
            email.style.animation = 'shake 0.5s';
            valido = false;
        } else {
            email.classList.remove('invalid');
            email.classList.add('valid');
        }
        
        if (!mensaje.value.trim() || mensaje.value.trim().length < 10) {
            mensaje.classList.add('invalid');
            mensaje.classList.remove('valid');
            mensaje.style.animation = 'shake 0.5s';
            valido = false;
        } else {
            mensaje.classList.remove('invalid');
            mensaje.classList.add('valid');
        }
        
        if (!privacidad.checked) {
            privacidad.parentElement.style.animation = 'shake 0.5s';
            valido = false;
        }
        
        if (!valido) {
            setTimeout(() => {
                document.querySelectorAll('[style*="animation"]').forEach(el => {
                    el.style.animation = '';
                });
            }, 500);
            return;
        }
        
        const formData = {
            name: nombre.value.trim(),
            email: email.value.trim(),
            subject: document.getElementById('subject')?.value.trim() || '',
            message: mensaje.value.trim()
        };
        
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Enviando...';
        
        try {
            const response = await submitContactForm(formData);

            // Guardar nombre el nombre en preferencias para mostrar un saludo personalizado
            saveUserPreference('userName', formData.name);
            renderGreeting();

            const formSuccess = document.getElementById('form-success');
            formSuccess.classList.add('mostrar');
            formSuccess.style.animation = 'fadeInUp 0.5s';
            formulario.reset();
            [nombre, email, mensaje].forEach(campo => {
                campo.classList.remove('valid', 'invalid');
            });
            setTimeout(() => formSuccess.classList.remove('mostrar'), 5000);
        } catch (error) {
            console.error('Error:', error);
            submitBtn.textContent = 'Error. Reintentar';
            setTimeout(() => submitBtn.textContent = 'Enviar mensaje', 2000);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Enviar mensaje';
        }
    });

    // Validación en tiempo real con feedback visual
    formulario.querySelectorAll('input, textarea').forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value.trim()) this.classList.add('valid');
        });
        input.addEventListener('input', function() {
            this.classList.remove('invalid');
        });
    });
}

// Seguimiento de servicios vistos 
const serviceCards = document.querySelectorAll('.servicio-card');
serviceCards.forEach(card => {
    card.addEventListener('click', () => {
        const title = card.querySelector('.card-title')?.textContent?.trim();
        if (title) trackServiceView(title);
    });
});

// Cargar testimonios usando api.js
const gridTestimonios = document.getElementById('testimonials-grid');
const loader = document.getElementById('testimonials-loader');

if (gridTestimonios && loader) {
    
    getTestimonials()
        .then(testimonios => {
            loader.style.display = 'none';
            
            testimonios.forEach(t => {
                const articulo = document.createElement('article');
                articulo.className = 'testimonio';
                
                const iniciales = t.autor.split(' ').map(n => n[0]).join('').toUpperCase();
                
                articulo.innerHTML = `
                    <blockquote>${t.texto}</blockquote>
                    <cite>
                        <div class="avatar">${iniciales}</div>
                        <div>
                            ${t.autor}
                            <span>${t.cargo}</span>
                        </div>
                    </cite>
                `;
                
                gridTestimonios.appendChild(articulo);
            });
            
            console.log('Testimonios cargados correctamente');
        })
        .catch(error => {
            console.error('Error al cargar testimonios:', error);
            loader.innerHTML = '<p>Error al cargar testimonios. Por favor intenta más tarde.</p>';
        });
}

console.log('Atalaya Studio cargado');

