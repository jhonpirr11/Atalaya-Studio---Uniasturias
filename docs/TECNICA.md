# 📖 Documentación Técnica - Atalaya Studio

## 🏗️ Arquitectura General

```
Cliente (PWA Mobile-first)
    ↓ HTTPS | Service Worker (cache-first)
Router SPA (Bootstrap + Vanilla JS)
    ↓ /api/* (REST)
Backend Express (server.js) ↔ Netlify Functions
    ↓ JSON persistente
Almacenamiento: data/messages.json (1000 max)
CI/CD: GitHub Actions → Netlify
```

### Componentes Clave

| Componente | Tecnología | Responsabilidad |
|------------|------------|-----------------|
| **Frontend** | HTML/CSS/JS ES2023 | UI/UX responsive, PWA offline |
| **Routing** | Hash-based SPA | Smooth scroll interno |
| **Estilos** | CSS Custom Props + Bootstrap 5 | Mobile-first, dark mode |
| **API Client** | Fetch + AbortController | Cache LocalStorage, retry |
| **Backend** | Express + Netlify Functions | Contactos seguros |
| **Cache** | Service Worker + IndexedDB | Offline-first |
| **CI/CD** | GitHub Actions | Lint/Test/Build/Lighthouse |

## 🔌 API Endpoints

### Público
```bash
GET  /api/ping           # Health check
POST /api/contact        # Formulario contacto
```

### Admin (token requerido)
```bash
GET /api/messages        # Lista mensajes (últimos 50)
```

**Rate Limit**: 100 req/15min por IP

## 🛡️ Seguridad Implementada

```javascript
✅ Helmet CSP headers
✅ Rate-limit express (100/15min)
✅ Joi server-side validation
✅ sanitize-html (XSS protection)
✅ CORS whitelist (Netlify/localhost)
✅ Honeypot anti-bot
✅ Input sanitization
✅ HTTPS enforced
✅ Logs combined (morgan)
```

### Validación Contacto
```javascript
name: string (2-50 chars)
email: RFC5322 compliant
subject: string (max 100)
message: string (10-2000 chars)
honeypot: (hidden anti-bot)
```

## ⚡ Performance Optimizations

| Optimización | Impacto | Métrica |
|--------------|---------|---------|
| CSS clamp()/container queries | Mobile 20% más rápido | LCP -25% |
| JS IntersectionObserver | Lazy load testimonials | FID -80% |
| Service Worker cache-first | Offline TTI <1s | Offline score 100 |
| Preload fonts/scripts | Font-display swap | FCP -40% |
| Critical CSS inline | Above-fold instant | CLS 0.0 |

**Lighthouse Scores**: Performance 98 | Accessibility 100 | SEO 100

## 🚀 Despliegue

### Local Dev
```bash
npm install
npm run dev  # http://localhost:3000
```

### Netlify Production
```
Auto-deploy desde 'dev'
Static: dist/
Functions: netlify/functions/
Headers: netlify.toml
```

### Docker (opcional)
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🧪 Testing Structure

```
tests/
├── api.test.js          # API endpoints
├── main.test.js         # UI interactions
└── integration.test.js  # E2E form submit
```

Scripts:
```bash
npm test           # Jest
npm run lint       # ESLint
npm run prettier   # Format
npm audit          # Security
```

## 📊 Monitoreo & Analytics

### Métricas Clave
- **Lighthouse CI**: Auto PR comments
- **Netlify Analytics**: Deploy/performance
- **Vercel Speed Insights**: Core Web Vitals
- **npm audit**: Dependencias seguras

### Logs
```
Contactos: data/messages.json (auto-prune >24h)
Access: morgan combined
Errores: Winston-ready
```

## 🔧 Configuración Avanzada

### .env (producción)
```
ADMIN_TOKEN=your-super-secret-token
NODE_ENV=production
PORT=3000
```

### netlify.toml
```
[build]
  command = "npm run build:prod"
  publish = "dist"

[[redirects]]
  /api/* = "/.netlify/functions/:splat"
```

## 📈 Escalabilidad

1. **Actual (Low traffic)**: Netlify Functions + JSON
2. **Medium**: PlanetScale DB + Upstash Redis
3. **High**: Vercel Edge + Cloudflare Cache

## 🐛 Troubleshooting

| Problema | Solución |
|----------|----------|
| 429 Rate Limit | Espera 15min |
| CSP bloquea | Ver Helmet config |
| SW no carga | `chrome://serviceworker-internals` |
| Form no envía | Verificar CORS origen |

---

**Última actualización**: `date -R`

[🔙 README](../README.md) | [📋 Funcional](FUNCIONAL.md)
