const nodemailer = require('nodemailer');
require('dotenv').config();

async function test() {
  const actualTransporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });

  try {
    await actualTransporter.verify();
    console.log('Nodemailer config is valid');
  } catch (err) {
    console.error('Nodemailer error:', err);
  }
}
test();
