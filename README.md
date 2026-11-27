# Paragi Lad — Portfolio

A lightweight personal portfolio built with HTML, CSS, vanilla JavaScript, Node.js and Express. Helmet is not used.


Health check: `http://localhost:3000/api/health`

Projects endpoint: `http://localhost:3000/api/projects`

## Contact form email setup
The contact form sends email through SMTP. Until SMTP values are configured, the API returns a helpful configuration message and the visible email link remains available.

Add your SMTP details to `.env`:
- `CONTACT_TO_EMAIL`: inbox that should receive enquiries
- `SMTP_HOST`: SMTP server hostname
- `SMTP_PORT`: usually 587 for STARTTLS or 465 for implicit TLS
- `SMTP_SECURE`: `true` for port 465, otherwise `false`
- `SMTP_USER` and `SMTP_PASS`: credentials from your email provider
- `SMTP_FROM`: verified sender address (optional; defaults to SMTP_USER)

Never commit `.env` or expose SMTP credentials in browser JavaScript.

## Personalize before publishing
Search the project for these placeholders:
- The visible email link is `paragilad@gmail.com`; set `CONTACT_TO_EMAIL` to the same address.
- Project descriptions and links in `server.js` — verify each description and add only public URLs you are allowed to share.
- LinkedIn, GitHub and resume links are configured in `public/index.html`.

The project descriptions are editable in the `projects` array in `server.js`. The project cards are rendered from `/api/projects`.

## API
- `GET /api/health` — server status
- `GET /api/projects` — portfolio project data
- `POST /api/contact` — validates and sends contact enquiries via configured SMTP

## Notes
- No database is required for this portfolio version.
- Basic contact rate limiting and a honeypot field are included.
- This project does not use Helmet.
