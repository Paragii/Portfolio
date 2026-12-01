# Paragi Lad — Portfolio

Personal portfolio for Paragi Lad, Full-Stack & Shopify Software Engineer. Built with HTML, CSS, vanilla JavaScript, Node.js, and Express.

## Local setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env` for the contact form (optional locally):
   - `PORT` (defaults to `3000`)
   - `CONTACT_TO_EMAIL`
   - `SMTP_HOST`
   - `SMTP_PORT` (`587` for STARTTLS, `465` for implicit TLS)
   - `SMTP_SECURE` (`true` for port `465`, otherwise `false`)
   - `SMTP_USER` and `SMTP_PASS`
   - `SMTP_FROM` (optional; defaults to `SMTP_USER`)
3. Start the server:
   ```bash
   npm start
   ```

## API Endpoints

- `GET /api/health` — Server health check
- `GET /api/projects` — Project metadata JSON
- `POST /api/contact` — Validates and sends contact form enquiries via SMTP (with rate limiting and honeypot check)
