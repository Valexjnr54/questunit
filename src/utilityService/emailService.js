const nodemailer = require("nodemailer");
const axios = require("axios");
const Handlebars = require("handlebars");
const fs = require("fs").promises;
const path = require("path");

class EmailService {
  constructor() {
    this.fromEmail = process.env.ZEPTO_FROM_EMAIL || "noreply@questunit.com";
    this.fromName = process.env.ZEPTO_FROM_NAME || "Quest Unit";

    // Create nodemailer transport with ZeptoMail SMTP
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.zeptomail.com",
      port: Number(process.env.SMTP_PORT) || 587,
      auth: {
        user: process.env.SMTP_USER || "emailapikey",
        pass: process.env.SMTP_PASSWORD,
      },
    });

    // Directory where email templates are stored
    this.templateDir = path.join(__dirname, "..", "templates", "emails");
    this.partialsDir = path.join(this.templateDir, "partials");
    console.log(this.templateDir, "templateDir");
    console.log(this.partialsDir, "partialsDir");

    // Initialize Handlebars partials
    this.initializePartials();

    // Register Handlebars helpers
    this.registerHandlebarsHelpers();
  }

  /**
   * Initialize Handlebars partials from the partials directory
   */
  async initializePartials() {
    try {
      // Check if partials directory exists
      try {
        await fs.access(this.partialsDir);
      } catch (error) {
        console.log("Partials directory not found, creating it...");
        await fs.mkdir(this.partialsDir, { recursive: true });
        return; // No partials to register yet
      }

      // Read all files in the partials directory
      const files = await fs.readdir(this.partialsDir);

      // Register each file as a partial
      for (const file of files) {
        if (path.extname(file) === ".hbs") {
          const partialName = path.basename(file, ".hbs");
          const partialContent = await fs.readFile(
            path.join(this.partialsDir, file),
            "utf8"
          );
          Handlebars.registerPartial(partialName, partialContent);
          console.log(`Registered partial: ${partialName}`);
        }
      }
    } catch (error) {
      console.error("Error initializing partials:", error);
    }
  }

  /**
   * Register custom Handlebars helpers
   */
  registerHandlebarsHelpers() {
    // Format date helper
    Handlebars.registerHelper("formatDate", function (date, format) {
      const moment = require("moment");
      return moment(date).format(format || "MMMM Do, YYYY");
    });

    // Uppercase helper
    Handlebars.registerHelper("uppercase", function (str) {
      return str.toUpperCase();
    });

    Handlebars.registerHelper("eq", function (arg1, arg2) {
      return arg1 === arg2;
    });
  }

  /**
   * Send an email using a template name and payload
   */
  async sendEmail(templateName, payload, receiverEmail, subject) {
    try {
      // Load the template file
      const templateString = await this.loadTemplateFile(templateName);

      // Add default context values for common elements
      const enrichedContext = {
        ...this.getDefaultContext(),
        ...payload,
      };
      console.log("EMAIL TEMPLATE CONTEXT DEBUG:", enrichedContext);

      // Compile the template with the provided context
      const html = this.compileTemplate(templateString, enrichedContext);

      // Send the email
      return await this.sendDirectEmail(receiverEmail, subject, html);
    } catch (error) {
      console.error("Error sending email:", error.message);
      return {
        code: 500,
        message: "Internal Server Error while sending email!",
        data: { error: error.message },
      };
    }
  }

  /**
   * Send a direct HTML email via nodemailer/ZeptoMail SMTP
   */
  async sendDirectEmail(receiverEmail, subject, html) {
    try {
      // If RESEND_API_KEY is provided, use Resend API
      if (process.env.RESEND_API_KEY) {
        try {
          const payload = {
            from: `"${this.fromName}" <${this.fromEmail}>`,
            to: [receiverEmail],
            subject,
            html,
          };

          const res = await axios.post(
            "https://api.resend.com/emails",
            payload,
            {
              headers: {
                Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
                "Content-Type": "application/json",
              },
            }
          );

          console.log("Resend response status:", res.status);
          return {
            code: res.status === 200 || res.status === 202 ? 200 : res.status,
            message: "Email sent successfully!",
            data: res.data,
          };
        } catch (err) {
          console.error("Error sending via Resend:", err.message);
          // fall through to ZeptoMail fallback
        }
      }

      const mailOptions = {
        from: `"${this.fromName}" <${this.fromEmail}>`,
        to: receiverEmail,
        subject: subject,
        html: html,
      };

      const response = await this.transporter.sendMail(mailOptions);

      console.log("ZeptoMail SMTP response:", response);

      return {
        code: 200,
        message: "Email sent successfully!",
        data: response,
      };
    } catch (error) {
      console.error("Error sending direct email:", error.message);
      return {
        code: 500,
        message: "Internal Server Error while sending direct email!",
        data: { error: error.message },
      };
    }
  }

  /**
   * Compile a Handlebars template with context data
   */
  compileTemplate(templateString, context) {
    try {
      const template = Handlebars.compile(templateString);
      return template(context);
    } catch (error) {
      console.error("Error compiling template:", error.message);
      throw error;
    }
  }

  /**
   * Load a template file from the templates directory
   */
  async loadTemplateFile(templateName) {
    try {
      const templatePath = path.join(this.templateDir, `${templateName}.hbs`);
      return await fs.readFile(templatePath, "utf8");
    } catch (error) {
      console.error(
        `Error loading template file ${templateName}:`,
        error.message
      );
      throw error;
    }
  }

  /**
   * Send an email using a Handlebars template
   */
  async sendTemplateEmail(templateName, context, receiverEmail, subject) {
    try {
      // Load the template file
      const templateString = await this.loadTemplateFile(templateName);

      // Add default context values for common elements
      const enrichedContext = {
        ...this.getDefaultContext(),
        ...context,
      };

      // Compile the template with the provided context
      const html = this.compileTemplate(templateString, enrichedContext);

      // Send the email
      return await this.sendDirectEmail(receiverEmail, subject, html);
    } catch (error) {
      console.error("Error sending template email:", error.message);
      return {
        code: 500,
        message: "Internal Server Error while sending template email!",
        data: { error: error.message },
      };
    }
  }

  /**
   * Send an email using a Handlebars template string (not from file)
   */
  async sendTemplateStringEmail(
    templateString,
    context,
    receiverEmail,
    subject
  ) {
    try {
      // Add default context values for common elements
      const enrichedContext = {
        ...this.getDefaultContext(),
        ...context,
      };

      // Compile the template with the provided context
      const html = this.compileTemplate(templateString, enrichedContext);

      // Send the email
      return await this.sendDirectEmail(receiverEmail, subject, html);
    } catch (error) {
      console.error("Error sending template string email:", error.message);
      return {
        code: 500,
        message: "Internal Server Error while sending template string email!",
        data: { error: error.message },
      };
    }
  }

  /**
   * Get default context values for templates
   */
  getDefaultContext() {
    return {
      companyName: process.env.COMPANY_NAME || "Quest Unit",
      logoUrl: process.env.COMPANY_LOGO_URL || "",
      brandColor: process.env.BRAND_COLOR || "#4CAF50",
      currentYear: new Date().getFullYear(),
      unsubscribeUrl:
        process.env.UNSUBSCRIBE_URL || "https://questunit.com/unsubscribe",
      privacyPolicyUrl:
        process.env.PRIVACY_POLICY_URL || "https://questunit.com/privacy",
      contactUrl: process.env.CONTACT_URL || "https://questunit.com/contact",
      footerText:
        process.env.EMAIL_FOOTER_TEXT ||
        "You're receiving this email because you signed up for Quest Unit.",
    };
  }
}

module.exports = new EmailService();
