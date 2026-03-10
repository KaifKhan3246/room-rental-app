const nodemailer = require('nodemailer');

const sendBookingRequestEmail = async (booking, vendor, room, user) => {
    try {
        // Create transporter
        // NOTE: For production, use real credentials in .env
        const transporter = nodemailer.createTransport({
            service: process.env.EMAIL_SERVICE || 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5002}`;
        const approveUrl = `${baseUrl}/api/bookings/action/${booking._id}/confirmed/${booking.approvalToken}`;
        const rejectUrl = `${baseUrl}/api/bookings/action/${booking._id}/rejected/${booking.approvalToken}`;

        const mailOptions = {
            from: `"StayEase" <${process.env.EMAIL_USER}>`,
            to: vendor.email,
            subject: `New Booking Request: ${room.title}`,
            html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px;">
                    <h2 style="color: #4f46e5;">New Room Request!</h2>
                    <p>Hi <strong>${vendor.name}</strong>,</p>
                    <p>You have a new booking request for your property: <strong>${room.title}</strong>.</p>
                    
                    <div style="background-color: #f8fafc; padding: 16px; border-radius: 8px; margin: 16px 0;">
                        <p><strong>Guest:</strong> ${user.name} (${user.email})</p>
                        <p><strong>Dates:</strong> ${booking.startDate.toLocaleDateString()} to ${booking.endDate.toLocaleDateString()}</p>
                        <p><strong>Total Amount:</strong> ₹${booking.totalAmount}</p>
                        <p><strong>Notes:</strong> ${booking.notes || 'No notes'}</p>
                    </div>

                    <p>Please take action on this request:</p>
                    
                    <div style="display: flex; gap: 12px; margin-top: 20px;">
                        <a href="${approveUrl}" style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">Approve Request</a>
                        <a href="${rejectUrl}" style="background-color: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-left: 10px;">Reject Request</a>
                    </div>

                    <p style="margin-top: 30px; font-size: 0.875rem; color: #64748b;">
                        You can also manage your bookings on the <a href="${process.env.CLIENT_URL}/dashboard" style="color: #4f46e5;">StayEase Website</a>.
                    </p>
                </div>
            `
        };

        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            await transporter.sendMail(mailOptions);
            console.log(`Email sent to vendor: ${vendor.email}`);
        } else {
            console.warn('Email credentials not provided. Skipping email dispatch.');
            console.log('--- MOCK EMAIL START ---');
            console.log(`To: ${vendor.email}`);
            console.log(`Subject: ${mailOptions.subject}`);
            console.log(`Approve Link: ${approveUrl}`);
            console.log(`Reject Link: ${rejectUrl}`);
            console.log('--- MOCK EMAIL END ---');
        }
    } catch (error) {
        console.error('Error sending email:', error);
    }
};

module.exports = { sendBookingRequestEmail };
