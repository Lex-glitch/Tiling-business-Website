# Groove & Grout — PRD

## Original Problem Statement
Tiling company website for "Groove & Grout" with:
- Gallery for uploading tiling work (admin-only)
- Customer rating/review section (public, instant)
- Contact section (form + displayed phone/email)
- Owner contact: 087 269 9888 / 089 953 4148 / grooveandgrout@gmail.com, services all over Ireland

## Architecture
- **Backend**: FastAPI + MongoDB (motor), JWT bearer auth (PyJWT + bcrypt). Admin seeded from .env on startup.
- **Frontend**: React 19 + Tailwind, react-router, sonner toasts, lucide icons. Brand palette burnt orange (#E25A1C) + deep navy (#0F2A5C) + mid blue (#2A7BC2), Clash Display + Outfit fonts.

## User Personas
1. **Visitor / Prospective Customer** — browses portfolio, reads reviews, submits inquiry, leaves review.
2. **Admin (Owner — Alex)** — logs in to upload gallery images, manage reviews, view/respond to inquiries.

## Core Requirements (static)
- Public landing page with Hero, Services, Gallery (filter + lightbox), Reviews, Contact
- Public POST: reviews, contact inquiries
- Admin-protected: gallery CRUD, review delete, inquiry list/read/delete
- Brand colors strictly from logo (orange + navy + mid blue)

## What's Implemented (2026-06-20)
- Landing page: Hero with brand gradient overlay & CTA, Services (6 cards bento), Gallery (filter chips + masonry + lightbox with keyboard nav), Reviews (avg rating summary + form + grid), Contact (split layout — form + navy info panel with phone/email/area), Footer with admin link
- Auth: /api/auth/login (bearer JWT, 7-day exp), /api/auth/me; admin seeded from `ADMIN_EMAIL` / `ADMIN_PASSWORD`
- Gallery: public GET, admin POST (base64 data URL or external URL) + DELETE
- Reviews: public GET + POST (1-5 rating validated), admin DELETE
- Contact: public POST, admin GET / PATCH read / DELETE
- Admin dashboard: sidebar nav, 3 tabs (Gallery upload + grid w/ delete, Reviews moderation, Inquiries with mark-read + delete + mailto/tel links)
- Backend tests: 15/15 pass; Frontend e2e: all flows pass

## Backlog / Next
- **P0**: Email notifications to admin on new contact inquiry (Resend integration) — user picked "Both" (dashboard + email)
- **P1**: Image upload to object storage (S3-compatible) instead of base64 in Mongo (avoids 16MB doc limit)
- **P1**: Review moderation toggle (currently instant-publish per user choice — option to switch to approval mode later)
- **P2**: Service area map / Ireland counties dropdown on contact form
- **P2**: SEO meta tags + sitemap, social share images, Google Business Profile schema
- **P2**: Before/After slider component for gallery items
- **P2**: WhatsApp click-to-chat button (popular in Ireland trades)

## Credentials
See `/app/memory/test_credentials.md`.
