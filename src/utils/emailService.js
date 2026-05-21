/**
 * Email Service using Nodemailer with Gmail SMTP
 */

const nodemailer = require('nodemailer');

/**
 * Create email transporter
 */
function createTransporter() {
  // Check if email is configured
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('⚠️  Email not configured. Set SMTP_USER and SMTP_PASS in .env file');
    return null;
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

/**
 * Generate HTML email template
 */
function generateWelcomeEmailHTML({ guestName, password, to, booking }) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
        .content { background-color: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
        .credentials { background-color: #fff3cd; border: 1px solid #ffc107; padding: 15px; margin: 20px 0; }
        .booking-details { background-color: #e7f3ff; border: 1px solid #2196F3; padding: 15px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        .button { background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; display: inline-block; margin: 10px 0; }
        strong { color: #2196F3; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🏨 Welcome to Our Hotel!</h1>
        </div>
        <div class="content">
          <h2>Dear ${guestName},</h2>
          <p>Thank you for choosing our hotel! Your reservation has been confirmed.</p>
          
          <div class="booking-details">
            <h3>📅 Booking Details:</h3>
            <p><strong>Room Number:</strong> ${booking.roomNumber}</p>
            <p><strong>Check-In:</strong> ${new Date(booking.checkInDate).toLocaleDateString()}</p>
            <p><strong>Check-Out:</strong> ${new Date(booking.checkOutDate).toLocaleDateString()}</p>
            <p><strong>Number of Guests:</strong> ${booking.numberOfGuests}</p>
          </div>
          
          <div class="credentials">
            <h3>🔐 Your Login Credentials:</h3>
            <p><strong>Email:</strong> ${to}</p>
            <p><strong>Password:</strong> ${password}</p>
            <p style="color: #d32f2f; font-size: 14px;">⚠️ Please keep this information secure and change your password after first login.</p>
          </div>
          
          <h3>What you can do with your account:</h3>
          <ul>
            <li>View your booking details</li>
            <li>Request help during your stay</li>
            <li>Access guest services</li>
            <li>Manage your profile</li>
          </ul>
          
          <p>We look forward to welcoming you!</p>
          
          <p>Best regards,<br>
          <strong>Hotel Management Team</strong></p>
        </div>
        <div class="footer">
          <p>This is an automated email. Please do not reply to this message.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Send welcome email with credentials to new guest
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.guestName - Guest name
 * @param {string} options.password - Generated password
 * @param {Object} options.booking - Booking details
 */
async function sendWelcomeEmail({ to, guestName, password, booking }) {
  const transporter = createTransporter();
  
  // If email is not configured, just log to console
  if (!transporter) {
    console.log('='.repeat(60));
    console.log('📧 EMAIL WOULD BE SENT TO:', to);
    console.log('='.repeat(60));
    console.log('Subject: Welcome to Our Hotel - Your Booking Confirmation');
    console.log('');
    console.log(`Dear ${guestName},`);
    console.log('');
    console.log('BOOKING DETAILS:');
    console.log(`Room Number: ${booking.roomNumber}`);
    console.log(`Check-In: ${booking.checkInDate}`);
    console.log(`Check-Out: ${booking.checkOutDate}`);
    console.log(`Number of Guests: ${booking.numberOfGuests}`);
    console.log('');
    console.log('YOUR LOGIN CREDENTIALS:');
    console.log(`Email: ${to}`);
    console.log(`Password: ${password}`);
    console.log('='.repeat(60));
    
    return { success: true, message: 'Email logged to console (SMTP not configured)' };
  }

  try {
    const mailOptions = {
      from: `"Hotel Management" <${process.env.SMTP_USER}>`,
      to: to,
      subject: 'Welcome to Our Hotel - Your Booking Confirmation',
      html: generateWelcomeEmailHTML({ guestName, password, to, booking })
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    
    return {
      success: true,
      message: 'Email sent successfully',
      messageId: info.messageId
    };
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    
    // Log to console as fallback
    console.log('='.repeat(60));
    console.log('📧 EMAIL FAILED TO SEND TO:', to);
    console.log('Error:', error.message);
    console.log('='.repeat(60));
    console.log('CREDENTIALS (for manual delivery):');
    console.log(`Email: ${to}`);
    console.log(`Password: ${password}`);
    console.log('='.repeat(60));
    
    throw new Error(`Failed to send email: ${error.message}`);
  }
}

module.exports = { sendWelcomeEmail };

// Made with Bob
