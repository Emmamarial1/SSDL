const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false, 
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

const sendVerificationEmail = async (email, token) => {
    const url = `${process.env.APP_URL}/auth/verify.html?token=${token}`;
    await transporter.sendMail({
        from: `"SSDL Library" <${process.env.SMTP_USER}>`,
        to: email,
        subject: 'Verify your email address for SSDL',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #142B35;">Welcome to the South Sudan Digital Library</h2>
                <p>Please click the button below to verify your email address. This link will expire in 24 hours.</p>
                <a href="${url}" style="display: inline-block; padding: 10px 20px; background-color: #BD9A60; color: #142B35; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 20px;">Verify Email</a>
                <p style="margin-top: 30px; font-size: 0.8rem; color: #666;">If you did not create an account, you can safely ignore this email.</p>
            </div>
        `
    });
};

const sendPasswordResetEmail = async (email, token) => {
    const url = `${process.env.APP_URL}/auth/reset-password.html?token=${token}`;
    await transporter.sendMail({
        from: `"SSDL Support" <${process.env.SMTP_USER}>`,
        to: email,
        subject: 'Password Reset Request - SSDL',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #142B35;">Password Reset Request</h2>
                <p>We received a request to reset the password for your SSDL account.</p>
                <a href="${url}" style="display: inline-block; padding: 10px 20px; background-color: #142B35; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 20px;">Reset Password</a>
                <p style="margin-top: 30px; font-size: 0.8rem; color: #666;">If you did not request a password reset, please ignore this email.</p>
            </div>
        `
    });
};

// NEW: Contact Form Email
const sendContactEmail = async (name, email, subject, message) => {
    await transporter.sendMail({
        from: `"SSDL Contact Form" <${process.env.SMTP_USER}>`,
        replyTo: email,
        to: process.env.SMTP_USER, // Sends to the admin's email
        subject: `New Contact Form Message: ${subject}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                <h2 style="color: #142B35;">New Message from SSDL Website</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Subject:</strong> ${subject}</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="white-space: pre-wrap;">${message}</p>
            </div>
        `
    });
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail, sendContactEmail };