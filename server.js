require("dotenv").config();

const express = require("express");
const path = require("path");
const rateLimit = require("express-rate-limit");
const nodemailer = require("nodemailer");

const app = express();
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: false, limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many messages. Please try again later." }
});

const projects = [
  {
    id: "anya",
    category: "E-commerce engineering, Backend engineering",
    title: "Anya",
    summary: "Engineered the 18-month subscription box workflow and custom Recharge portal widget (SDK 1.88.0), maintained Shopify Admin GraphQL (2026-10) order/inventory/fulfillment flows, integrated 5+ services (Shopify, Firebase, Recharge, Airtable, Klaviyo, Nodemailer SMTP), and upgraded Cloud Functions v1 to v2 on Node 24 (52 to 28 active exports).",
    technologies: ["Shopify", "Liquid", "Node.js", "Express.js", "GraphQL Admin", "Cloud Functions v2", "Firebase", "Airtable", "Recharge", "Klaviyo", "SMTP"],
    type: "Professional project",
    link: "https://thisisanya.com"
  },
  {
    id: "stoga",
    category: "E-commerce engineering",
    title: "Stoga Fitness",
    summary: "Customized the D2C fitness storefront using Shopify Online Store 2.0 architecture (JSON templates, sections, blocks, metafields, and metaobjects) to match final design specifications. Configured collections, navigation, and app integrations, and improved Core Web Vitals via image optimization, lazy loading, and script cleanup.",
    technologies: ["Shopify", "Liquid", "Online Store 2.0", "JavaScript", "Metafields", "Metaobjects", "Core Web Vitals"],
    type: "Professional project",
    link: "https://stoga.fit/?preview_theme_id=159610994906&pb=0"
  },
  {
    id: "le-tien",
    category: "Custom development",
    title: "Le-Tien",
    summary: "Built a custom guided jewellery questionnaire to capture customer preferences in a responsive multi-step flow and translate selections into a tailored storefront enquiry experience.",
    technologies: ["JavaScript", "Shopify", "HTML5", "CSS3"],
    type: "Professional project",
    link: ""
  },
  {
    id: "task-manager",
    category: "Backend engineering",
    title: "Task Manager API",
    summary: "REST API for user authentication and task workflows built with Node.js, Express.js, MongoDB, Mongoose, and bcrypt password hashing.",
    technologies: ["Node.js", "Express.js", "MongoDB", "Mongoose", "bcrypt", "REST APIs"],
    type: "Personal project",
    link: ""
  }
];

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Portfolio server is running." });
});

app.get("/api/projects", (req, res) => {
  res.json({ success: true, projects });
});

app.post("/api/contact", contactLimiter, async (req, res, next) => {
  try {
    const { name, email, message, website } = req.body;

    // Honeypot: bots may fill this hidden field; accept silently without sending.
    if (website) {
      return res.status(200).json({ success: true, message: "Message received." });
    }

    if (![name, email, message].every(value => typeof value === "string")) {
      return res.status(400).json({ success: false, message: "Please complete all fields." });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      return res.status(400).json({ success: false, message: "Please complete all fields." });
    }
    if (cleanName.length > 80 || cleanEmail.length > 254 || cleanMessage.length > 3000) {
      return res.status(400).json({ success: false, message: "One or more fields are too long." });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email address." });
    }

    const smtpReady = process.env.SMTP_HOST && process.env.SMTP_USER &&
      process.env.SMTP_PASS && process.env.CONTACT_TO_EMAIL;

    if (!smtpReady) {
      return res.status(503).json({
        success: false,
        message: "The contact form is not configured yet. Please use the email link instead."
      });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE).toLowerCase() === "true",
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: process.env.CONTACT_TO_EMAIL,
      replyTo: cleanEmail,
      subject: `Portfolio enquiry from ${cleanName}`,
      text: `Name: ${cleanName}\nEmail: ${cleanEmail}\n\n${cleanMessage}`
    });

    res.status(200).json({ success: true, message: "Thanks for reaching out. Your message has been sent." });
  } catch (error) {
    next(error);
  }
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: "The requested resource was not found." });
});

app.use((error, req, res, next) => {
  console.error("Server error:", error.message);
  res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Portfolio running at http://localhost:${PORT}`);
  });
}

module.exports = app;
