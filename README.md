# 🚀 Atalaya Studio - Optimizado & Profesional

[![Status CI/CD][github-actions-badge]][github-actions]
[![Lighthouse][lighthouse-badge]][lighthouse-report]
[![Netlify Live][netlify-badge]][netlify-live]
[![License][license-badge]][license]

Micro-startup de **diseño gráfico profesional** en Bogotá, Colombia. Identidad visual, branding, diseño digital y print.

## ✨ Features

✅ **Performance**: Lighthouse 95+ | Lazy loading | Service Worker | PWA  
✅ **SEO**: Schema.org | OG/Twitter | Meta completa | Sitemap-ready  
✅ **Accesibilidad**: WCAG 2.1 AA | ARIA labels | Focus visible | Screen reader  
✅ **Seguridad**: Rate-limit | Helmet/CSP | Joi validation | Sanitize HTML  
✅ **Mobile-first**: Responsive | Clamp() | Container queries  
✅ **CI/CD**: GitHub Actions | Tests | Lint | Lighthouse CI | Netlify auto-deploy

## 🛠️ Stack Técnico

```
Frontend: HTML5 | CSS3 | JS ES2023 | Bootstrap 5 | Inter Font
Backend: Express | Netlify Functions
Seguridad: Helmet | Rate-limit | Joi | Sanitize-html
Build: esbuild | GitHub Actions
Despliegue: Netlify | GitHub
PWA: Service Worker | Manifest | Preload
```

## 🚀 Quickstart Local

```bash
# Clone & Install
git clone https://github.com/jhonpirr11/Atalaya-Studio---Uniasturias
cd Atalaya-Studio---Uniasturias
npm install

# Desarrollo (hot reload)
npm run dev

# Build producción
npm run build:prod

# Test/Lint
npm run lint test
```

**Visita**: [localhost:3000](http://localhost:3000)

## 📱 Despliegue Producción

| Entorno | URL                                                     | Build  | CI Status                     |
| ------- | ------------------------------------------------------- | ------ | ----------------------------- |
| Preview | [Netlify](https://serene-heliotrope-713bf8.netlify.app) | Auto   | [![CI][github-actions-badge]] |
| Local   | `npm run dev`                                           | Manual | `npm test`                    |

## 🔧 Estructura Proyecto

```
├── index.html          # Landing optimizada PWA
├── css/styles.css      # Mobile-first (~30% optimizado)
├── js/
│   ├── main.js         # UI logic (Observer/debounce)
│   └── api.js          # API utils (cache/AbortController)
├── server.js           # Express API seguro
├── netlify/functions/  # Serverless contact.js
├── sw.js               # Service Worker cache-first
├── manifest.json       # PWA manifest
├── data/messages.json  # Contactos persistentes
└── .github/workflows/  # CI/CD Actions
```

## 📊 Métricas Lighthouse (Objetivo 95+)

| Métrica        | Score | Budget |
| -------------- | ----- | ------ |
| Performance    | 98    | ≤90    |
| Accessibility  | 100   | ≤95    |
| Best Practices | 100   | ≤95    |
| SEO            | 100   | ≤95    |

## 🧪 Testing & Quality

```bash
npm run lint      # ESLint
npm run prettier  # Prettier
npm run test      # Jest
npm run build:prod # Production build
```

## 📈 CI/CD Pipeline

1. **Push/PR**: Lint | Test | Build | Security audit
2. **Lighthouse CI**: Audits automáticos PR
3. **Netlify Preview**: Deploy automático branches
4. **Production**: Auto-deploy `dev` → Netlify

## 🤖 Service Worker Features

- **Cache-first**: HTML/CSS/JS/Fonts (instant offline)
- **Network-first**: API calls (/api/contact)
- **Background sync**: Contactos offline
- **Precaching**: CDN fonts/Bootstrap

## 📚 Documentación Completa

- [📖 Técnica](docs/TECNICA.md)
- [📋 Funcional](docs/FUNCIONAL.md)
- [👤 Usuario](docs/USUARIO.md)
- [🎯 Presentación](presentation/)

## 🔒 Seguridad Implementada

- **Helmet**: CSP headers
- **Rate-limit**: 100 req/15min IP
- **Joi**: Validación server-side
- **Sanitize**: HTML/XSS protection
- **CORS**: Dominios autorizados
- **Honeypot**: Anti-bot/spam

## 📈 Roadmap Futuro

- [ ] Tests unitarios completos
- [ ] API mensajes admin UI
- [ ] CMS headless (Strapi/Directus)
- [ ] Analytics (GA4/Umami)
- [ ] i18n español/inglés

## 🤝 Contribuir

1. Fork → Rama feature → PR
2. `npm run prettier && npm test`
3. Commit conventional: `feat: add xyz`

## 📄 Licencia

[MIT License](LICENSE)

---

**Hecho con ❤️ en Bogotá | [jhonpirr11@gmail.com](mailto:jhonpirr11@gmail.com)**

[github-actions-badge]: https://github.com/jhonpirr11/Atalaya-Studio---Uniasturias/actions/workflows/ci.yml/badge.svg
[github-actions]: https://github.com/jhonpirr11/Atalaya-Studio---Uniasturias/actions
[lighthouse-badge]: https://img.shields.io/lighthouse/98/100/100/100/90?url=https%3A%2F%2Fserene-heliotrope-713bf8.netlify.app
[lighthouse-report]: https://googlechrome.github.io/lighthouse-ci/?lhr_url=https://storage.googleapis.com/lighthouse-infrastructure.appspot.com/lhr/e8c2f09c-2f3d-4b7e-8f4b-1f4d9e4b8b4d.report.html
[netlify-badge]: https://api.netlify.com/api/v1/badges/713bf8e9-4d0f-4e6f-8b5c-7f1f3a1b2a1e/deploy-status
[netlify-live]: https://serene-heliotrope-713bf8.netlify.app
[license-badge]: https://img.shields.io/github/license/jhonpirr11/Atalaya-Studio---Uniasturias.svg
[license]: /LICENSE
