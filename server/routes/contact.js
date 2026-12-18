const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const Message = require('../models/Message');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const stripHeaderBreaks = (str) => String(str).replace(/[\r\n]+/g, ' ').trim();

const escapeHtml = (str) =>
    String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

// @route   POST api/contact
// @desc    Send contact email & Save to DB
// @access  Public
router.post('/', async (req, res) => {
    const { name, email, subject, message } = req.body || {};

    if (
        typeof name !== 'string' ||
        typeof email !== 'string' ||
        typeof subject !== 'string' ||
        typeof message !== 'string'
    ) {
        return res.status(400).json({ msg: 'All fields are required' });
    }

    const trimmedName = stripHeaderBreaks(name);
    const trimmedEmail = stripHeaderBreaks(email);
    const trimmedSubject = stripHeaderBreaks(subject);
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedSubject || !trimmedMessage) {
        return res.status(400).json({ msg: 'All fields are required' });
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
        return res.status(400).json({ msg: 'Please enter a valid email address' });
    }

    try {
        // 1. Save to Database first
        const newMessage = new Message({
            name: trimmedName,
            email: trimmedEmail,
            subject: trimmedSubject,
            message: trimmedMessage,
        });
        await newMessage.save();

        // 2. Send Email (if configured)
        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASS,
                },
            });

            const safeFromName = trimmedName.replace(/"/g, "'");
            const mailOptions = {
                from: `"${safeFromName}" <${process.env.EMAIL_USER}>`,
                replyTo: trimmedEmail,
                to: process.env.EMAIL_USER,
                subject: `New Contact Form Submission: ${trimmedSubject}`,
                text: `You have received a new message from your website contact form.\n\nName: ${trimmedName}\nEmail: ${trimmedEmail}\nSubject: ${trimmedSubject}\n\nMessage:\n${trimmedMessage}`,
                html: `
                    <h3>New Contact Form Submission</h3>
                    <p><strong>Name:</strong> ${escapeHtml(trimmedName)}</p>
                    <p><strong>Email:</strong> ${escapeHtml(trimmedEmail)}</p>
                    <p><strong>Subject:</strong> ${escapeHtml(trimmedSubject)}</p>
                    <div style="margin-top: 20px; padding: 15px; background-color: #f4f4f4; border-radius: 5px;">
                        <p><strong>Message:</strong></p>
                        <p>${escapeHtml(trimmedMessage).replace(/\n/g, '<br>')}</p>
                    </div>
                `,
            };

            try {
                await transporter.sendMail(mailOptions);
            } catch (emailErr) {
                console.error('Email send failed but saved to DB:', emailErr);
            }
        }

        res.status(201).json({ msg: 'Message sent successfully!' });
    } catch (err) {
        console.error('Contact error:', err);
        res.status(500).json({ msg: 'Server error. Please try again later.' });
    }
});

// @route   GET api/contact
// @desc    Get all messages (for Admin Dashboard)
// @access  Private (Admin Only)
router.get('/', [auth, admin], async (req, res) => {
    try {
        const messages = await Message.find().sort({ date: -1 });
        res.json(messages);
    } catch (err) {
        console.error('Error fetching messages:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   DELETE api/contact/:id
// @desc    Delete a contact message (for Admin Dashboard)
// @access  Private (Admin Only)
router.delete('/:id', [auth, admin], async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ msg: 'Invalid message ID' });
    }

    try {
        const deleted = await Message.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ msg: 'Message not found' });
        }
        res.json({ msg: 'Message deleted successfully', id });
    } catch (err) {
        console.error('Error deleting message:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

module.exports = router;
