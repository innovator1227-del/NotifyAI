import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  requireTLS: true,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000,
});

export const sendContactEmail = async ({ name, email, message }) => {
  return transporter.sendMail({
    from: `"NotifyAI Contact" <${process.env.EMAIL_USER}>`,
    to: process.env.CONTACT_EMAIL,
    replyTo: {
      name,
      address: email,
    },
    subject: `New NotifyAI contact message from ${name}`,
    text: `
Name: ${name}
Email: ${email}

Message:
${message}
    `,
  });
};
