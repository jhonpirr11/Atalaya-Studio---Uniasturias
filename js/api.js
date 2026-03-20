

/**
 * Obtener testimonios (datos quemados)
 * @returns {Promise<Array>} Array de testimonios
 */
export async function getTestimonials() {
    // Simular llamada a API
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return [
        {
            texto: "Atalaya transformó completamente nuestra identidad de marca. Superaron nuestras expectativas.",
            autor: "Shakira Gómez",
            cargo: "Directora de Marketing, TechCorp"
        },
        {
            texto: "Trabajar con Atalaya fue una experiencia increíble.",
            autor: "Carlos Ramírez",
            cargo: "Fundador, Startup123"
        },
        {
            texto: "Y si alguna vez sentiste algo lindo por míPerdóname, perdónameSi alguna vez sentiste algo lindo por míPerdóname, perdóname, bebé.",
            autor: "La factoria",
            cargo: "Eddy Loveer"
        }
    ];
}

export function saveUserPreference(key, value) {
    try {
        localStorage.setItem(`atalaya_${key}`, JSON.stringify(value));
    } catch (e) {
        console.warn('LocalStorage no disponible:', e);
    }
}

export function loadUserPreference(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(`atalaya_${key}`);
        return item ? JSON.parse(item) : defaultValue;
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

/**
 * Enviar formulario de contacto a la API
 * @param {Object} formData - Datos del formulario
 * @returns {Promise<Object>} Respuesta del servidor
 */
export async function submitContactForm(formData) {
    // Valida los datos antes de enviar
    if (!formData || !formData.name || !formData.email || !formData.message) {
        throw new Error('Datos inválidos');
    }

    // Enviar al backend (Netlify Functions o  Express)
    const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(payload.error || 'Error al enviar el mensaje');
    }

    return payload;
}

/**
 * Obtener token CSRF (implementación de ejemplo)
 * @returns {string|null}
 */
export function getCsrfToken() {
    const metaTag = document.querySelector('meta[name="csrf-token"]');
    return metaTag ? metaTag.getAttribute('content') : null;
}

