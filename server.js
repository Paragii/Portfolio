require("dotenv").config();

const express = require("express");
const path = require("path");
const rateLimit = require("express-rate-limit");
const nodemailer = require("nodemailer");

const app = express();
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");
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
    category: "E-commerce engineering",
    title: "Anya",
    summary: "Shopify engineering across subscriptions, custom bundles, integrations and store performance.",
    technologies: ["Shopify", "Liquid", "JavaScript", "GraphQL", "Recharge", "Klaviyo"],
    type: "Professional project",
    link: "https://thisisanya.com"
  },
  {
    id: "stoga",
    category: "E-commerce engineering",
    title: "Stoga Fitness",
    summary: "Contributed to the Shopify storefront for a fitness brand, supporting responsive storefront improvements and e-commerce functionality for the customer shopping experience.",
    technologies: ["Shopify", "JavaScript", "Liquid"],
    type: "Professional project",
    link: "https://stoga.fit/?pb=0"
  },
  {
    id: "le-tien",
    category: "Custom development",
    title: "Le-Tien",
    summary: "Built a custom jewellery questionnaire to capture customer preferences through a guided, responsive experience and translate the selections into a tailored enquiry flow.",
    technologies: ["JavaScript", "Shopify", "HTML", "CSS"],
    type: "Professional project",
    link: ""
  },
  {
    id: "task-manager",
    category: "Backend engineering",
    title: "Task Manager API",
    summary: "A learning project for building a REST API with user accounts, task data and CRUD workflows. Update this as features are completed.",
    technologies: ["Node.js", "Express.js", "MongoDB", "Mongoose", "bcrypt"],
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

app.listen(PORT, () => {
  console.log(`Portfolio running at http://localhost:${PORT}`);
});
