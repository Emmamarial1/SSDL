const db = require('../config/db');
const { sendContactEmail } = require('../utils/mailer');

const submitContactForm = async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({ message: 'Please fill in all required fields.' });
        }

        // 1. Save to Database first (so it's never lost)
        await db.query(
            'INSERT INTO contact_messages (name, email, subject, message) VALUES ($1, $2, $3, $4)',
            [name, email, subject || 'General Inquiry', message]
        );

        // 2. Try to send the email (if it fails, the message is still safe in the DB)
        try {
            await sendContactEmail(name, email, subject || 'General Inquiry', message);
        } catch (mailErr) {
            console.error("Email failed to send, but message was saved to DB:", mailErr.message);
        }

        res.json({ message: 'Your message has been sent successfully. We will get back to you soon.' });
    } catch (err) {
        console.error("Contact Form Error:", err);
        res.status(500).json({ message: 'Failed to send message. Please try again later.' });
    }
};

module.exports = { submitContactForm };