# 📋 Documentación Funcional - Atalaya Studio

## 👥 Personas & Flujos Usuario

### 🎯 Usuario Objetivo (Primary Persona)
```
María Diseñadora
Edad: 28 | Freelance/Startup
Objetivo: Contratar diseño gráfico confiable
Dolor: Precios altos, entregas lentas, comunicación pobre
```

### 📱 User Journey Map

```
1. DESCUENTRO     → Google "diseño gráfico Bogotá"
2. NAVEGACIÓN     → Visita landing → Servicios → Testimonios
3. CONSIDERACIÓN  → Formulario contacto → Envía mensaje
4. CONVERSIÓN     → Respuesta 24h → Contrato
5. RETENCIÓN      → Recomendación → Referidos
```

## 🔄 Flujos Principales

### 1️⃣ Landing → Contacto (Primary Flow)
```
Hero CTA → Formulario → Submit → Success → Email confirm
   ↓ Offline? → SW queue → Background sync
```

```
Pre-condiciones:
- Conexión estable o modo offline

Post-condiciones:
- Mensaje guardado en data/messages.json
- Feedback visual usuario
- Log server-side
```

### 2️⃣ Tema Claro/Oscuro (UX Delight)
```
Click toggle → LocalStorage → Immediate switch
   ↓ Persistente entre sesiones
```

### 3️⃣ Navegación Smooth (80% retención)
```
Anchor links → Smooth scroll + offset navbar
   ↓ Scroll hide navbar (mobile perf)
```

## 📊 Casos de Uso (Use Cases)

| ID | Actor | Acción | Resultado Esperado | Edge Case |
|----|--------|---------|-------------------|-----------|
| UC-01 | Visitante | Landing inicial | Hero visible <2s | Offline → SW cached |
| UC-02 | Usuario | Toggle tema | Cambio instantáneo | LocalStorage bloqueado |
| UC-03 | Prospecto | Contacto form | Submit → Success | Rate-limit → Mensaje claro |
| UC-04 | Admin | /api/messages | Lista JSON | Token inválido → 401 |
| UC-05 | Mobile | Navegación | Responsive perfecto | Landscape/portrait |

## 🎯 Requisitos No Funcionales

| Criterio | Nivel | Métrica |
|----------|--------|---------|
| **Performance** | A | Lighthouse 95+ |
| **Accesibilidad** | AA | WCAG 2.1 |
| **Responsive** | 100% | Chrome DevTools |
| **Offline** | Completo | SW + Manifest |
| **Seguridad** | Alto | OWASP Top10 mitigado |

## 📱 Features por Device

```
Mobile (70% tráfico):
✓ Touch targets 48px+
✓ Swipe navigation
✓ PWA install
✓ Dark mode auto

Tablet/Desktop:
✓ Hover states
✓ Keyboard nav
✓ Print styles
```

## 🧪 Escenarios Críticos

### Offline Scenario
```
1. Usuario sin red abre app → Cached HTML/CSS/JS
2. Llena formulario → Queue SW
3. Reconecta → Auto-sync → Server confirma
```

### Error Handling
```
400 Bad Request → Form feedback específico
429 Rate Limit → "Intenta en 15min"
500 Server Error → Retry logic client-side
Offline → "Guardado, sincronizaremos pronto"
```

### Accessibility Testing
```
✅ Screen Reader (NVDA/VoiceOver)
✅ Keyboard only (Tab/Enter/Esc)
✅ High contrast mode
✅ Reduced motion support
✅ Color blindness tested
```

## 📈 KPIs Funcionales

| Métrica | Objetivo | Tool |
|---------|----------|------|
| Contact Form Completion | >70% | Analytics |
| Bounce Rate | <40% | GA4 |
| Time to Interactive | <2s | Lighthouse |
| PWA Installs | >20% mobile | Netlify |

## 🔄 Versionado Features

| v1.0 Initial | Landing básica |
| v1.1 Perf | Lazy/CSS opt |
| v2.0 Current | PWA/Seguridad/CI |
| v3.0 Future | CMS + Admin UI |

---

**Última update**: `date`

[🏠 README](../README.md) | [👤 Usuario](USUARIO.md)
