/**
 * Atalaya Studio API Utils - Optimizado con cache, AbortController, error handling
 */

const CACHE_PREFIX = 'atalaya_';
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24h

// Testimonials cache
let testimonialsCache = null;
let cacheTimestamp = null;

export async function getTestimonials() {
    // Check cache first
    if (testimonialsCache && cacheTimestamp && (Date.now() - cacheTimestamp < CACHE_TTL)) {
        return Promise.resolve(testimonialsCache);
    }

    // Simular API call con cache
    await new Promise(resolve => setTimeout(resolve, 300)); // Reduced delay
    
    try {
        const testimonials = [
            {
                id: 1,
                texto: "Atalaya transformó completamente nuestra identidad de marca. Superaron todas nuestras expectativas con un diseño excepcional.",
                autor: "Shakira Gómez",
                cargo: "Directora de Marketing, TechCorp Colombia"
            },
            {
                id: 2,
                texto: "El trabajo de Atalaya fue profesional, creativo y entregado a tiempo. Altamente recomendado.",
                autor: "Carlos Ramírez",
                cargo: "Fundador & CEO, Startup123"
            },
            {
                id: 3,
                texto: "Desde el logo hasta las redes sociales, Atalaya creó una identidad coherente que representa perfectamente nuestra visión.",
                autor: "María López",
                cargo: "Gerente Creativa, BrandNew Agency"
            }
        ];

        // Cache result
        testimonialsCache = testimonials;
        cacheTimestamp = Date.now();
        saveUserPreference('testimonialsCache', { data: testimonials, timestamp: cacheTimestamp });

        return testimonials;
    } catch (error) {
        console.error('Testimonials error:', error);
        // Fallback to cached data if available
        return testimonialsCache || [];
    }
}

export function saveUserPreference(key, value) {
    try {
        localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(value));
    } catch (e) {
        console.warn('LocalStorage no disponible:', e);
    }
}

export function loadUserPreference(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(`${CACHE_PREFIX}${key}`);
        if (!item) return defaultValue;
        
        const parsed = JSON.parse(item);
        // Check TTL for complex objects
        if (parsed.timestamp && (Date.now() - parsed.timestamp > CACHE_TTL)) {
            localStorage.removeItem(`${CACHE_PREFIX}${key}`);
            return defaultValue;
        }
        
        return parsed.data || parsed;
    } catch (e) {
        console.warn('Error leyendo LocalStorage:', e);
        return defaultValue;
    }
}

export function toggleDarkMode() {
    const isDark = loadUserPreference('darkMode', false);
    const newMode = !isDark;
    saveUserPreference('darkMode', newMode);
    document.body.classList.toggle('dark-mode', newMode);
    return newMode;
}

const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

/**
 * Enviar formulario con AbortController, retry logic, optimizado
 */
export async function submitContactForm(formData, retries = 2) {
    // Validación client-side mejorada
    const errors = validateFormData(formData);
    if (errors.length) {
        throw new Error(errors.join(', '));
    }

    const url = '/api/contact';
    
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify(formData),
                signal: AbortSignal.timeout(10000) // Modern timeout
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `HTTP ${response.status}`);
            }

            const data = await response.json();
            clearTimeout(timeoutId);
            return data;
            
        } catch (error) {
            if (error.name === 'AbortError' || attempt === retries) {
                throw new Error(`Error de conexión (intento ${attempt}/${retries}). Verifica tu conexión.`);
            }
            // Wait exponential backoff
            await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
        }
    }
}

function validateFormData(data) {
    const errors = [];
    if (!data.name?.trim() || data.name.trim().length < 2) errors.push('Nombre inválido');
    if (!data.email?.match(/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/)) errors.push('Email inválido');
    if (!data.message?.trim() || data.message.trim().length < 10) errors.push('Mensaje muy corto');
    return errors;
}

export function getCsrfToken() {
    const metaTag = document.querySelector('meta[name="csrf-token"]');
    return metaTag?.getAttribute('content') || null;
}

// Cleanup function
export function cleanup() {
    if (controller) controller.abort();
}

// Cache testimonials on app start (prefetch)
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(console.warn);
}

console.log('Atalaya API utils optimizados cargados');

