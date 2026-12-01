import nodemailer from 'nodemailer';
import 'dotenv/config';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

export const sendRegistrationEmails = async (farmerData) => {
    try {
        // 1. Email to the Factory Agronomy Team
        const adminMail = {
            from: `"Njoro Portal" <${process.env.EMAIL_USER}>`,
            to: process.env.FACTORY_EMAIL,
            subject: `New Farmer Registration: ${farmerData.firstName} ${farmerData.lastName}`,
            text: `New Farmer Registration\n\nName: ${farmerData.firstName} ${farmerData.lastName}\nPhone: ${farmerData.phone}\nLocation: ${farmerData.village}, ${farmerData.subCounty}, ${farmerData.county}\nFarm Size: ${farmerData.totalAcres} acres (${farmerData.availableAcres} available)\nCrops: ${farmerData.crops}\nPartnership: ${farmerData.partnershipType}`,
            html: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background-color: #ffffff;">
                
                <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-bottom: 3px solid #047857;">
                    <div style="font-size: 24px; font-weight: 900; letter-spacing: 1px;">
                        <span style="color: #047857;">NJORO</span> <span style="color: #ea580c;">CANNING</span>
                    </div>
                    <div style="color: #4b5563; font-size: 12px; font-weight: 600; letter-spacing: 2px; margin-top: 4px;">FARMER PARTNERSHIPS</div>
                </div>
                
                <div style="padding: 30px; color: #374151; line-height: 1.6;">
                    <p style="font-size: 16px; margin-top: 0; color: #111827; font-weight: 600;">System Notification: New Registration</p>

                    <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 20px; margin: 20px 0;">
                        <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 10px 0; color: #6b7280; width: 35%; border-bottom: 1px solid #e5e7eb;"><strong>Name:</strong></td>
                                <td style="padding: 10px 0; font-weight: 600; border-bottom: 1px solid #e5e7eb; color: #111827;">${farmerData.firstName} ${farmerData.lastName}</td>
                            </tr>
                            <tr>
                                <td style="padding: 10px 0; color: #6b7280; border-bottom: 1px solid #e5e7eb;"><strong>Phone:</strong></td>
                                <td style="padding: 10px 0; font-weight: 600; border-bottom: 1px solid #e5e7eb; color: #111827;">${farmerData.phone}</td>
                            </tr>
                            <tr>
                                <td style="padding: 10px 0; color: #6b7280; border-bottom: 1px solid #e5e7eb;"><strong>Location:</strong></td>
                                <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; color: #111827;">${farmerData.village}, ${farmerData.subCounty}, ${farmerData.county}</td>
                            </tr>
                            <tr>
                                <td style="padding: 10px 0; color: #6b7280; border-bottom: 1px solid #e5e7eb;"><strong>Farm Size:</strong></td>
                                <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; color: #111827;">${farmerData.totalAcres} acres (${farmerData.availableAcres} available)</td>
                            </tr>
                            <tr>
                                <td style="padding: 10px 0; color: #6b7280; border-bottom: 1px solid #e5e7eb;"><strong>Crops:</strong></td>
                                <td style="padding: 10px 0; font-weight: 700; color: #047857; border-bottom: 1px solid #e5e7eb;">${farmerData.crops}</td>
                            </tr>
                            <tr>
                                <td style="padding: 10px 0; color: #6b7280;"><strong>Partnership:</strong></td>
                                <td style="padding: 10px 0; color: #111827;">${farmerData.partnershipType}</td>
                            </tr>
                        </table>
                    </div>
                </div>
                
                <div style="background-color: #1f2937; padding: 15px; text-align: center; color: #9ca3af;">
                    <p style="margin: 0; font-size: 12px;">Automated system notification from the Njoro Farmer Portal.</p>
                </div>
            </div>
            `
        };
        await transporter.sendMail(adminMail);

        // 2. Email to the Farmer (Spam-safe with text fallback and HTML text logo)
        if (farmerData.email) {
            const farmerMail = {
                from: `"Njoro Canning Factory" <${process.env.EMAIL_USER}>`,
                to: farmerData.email,
                subject: 'Registration Received - Njoro Canning Factory',
                text: `Karibu ${farmerData.firstName}!\n\nThank you for registering your interest with Njoro Canning Factory. We have successfully received your farm profile for ${farmerData.county} County.\n\nOur agronomy team is reviewing your submission for ${farmerData.crops}. A field officer will contact you shortly on ${farmerData.phone} to discuss the next steps.\n\nImportant: Agronomists typically call between 8:00 AM and 5:00 PM, Monday through Saturday.\n\nGrow with certainty.\nNjoro Canning Factory (K) Ltd`,
                html: `
                <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; background-color: #ffffff;">
                    
                    <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-bottom: 3px solid #047857;">
                        <div style="font-size: 26px; font-weight: 900; letter-spacing: 1px;">
                            <span style="color: #047857;">NJORO</span> <span style="color: #ea580c;">CANNING</span>
                        </div>
                        <div style="color: #4b5563; font-size: 12px; font-weight: 600; letter-spacing: 2px; margin-top: 4px;">FACTORY (K) LTD</div>
                    </div>
                    
                    <div style="padding: 30px; color: #374151; line-height: 1.6;">
                        <h2 style="color: #111827; font-size: 22px; margin-top: 0;">Karibu, ${farmerData.firstName}!</h2>
                        <p style="font-size: 16px;">Thank you for registering your interest. We have successfully received your farm profile.</p>

                        <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; padding: 20px; margin: 25px 0;">
                            <h3 style="margin: 0 0 15px 0; color: #166534; font-size: 16px; border-bottom: 1px solid #bbf7d0; padding-bottom: 8px;">Registration Summary</h3>
                            <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
                                <tr>
                                    <td style="padding: 6px 0; color: #4b5563; width: 30%;"><strong>Location:</strong></td>
                                    <td style="padding: 6px 0; font-weight: 600; color: #111827;">${farmerData.county} County</td>
                                </tr>
                                <tr>
                                    <td style="padding: 6px 0; color: #4b5563;"><strong>Crops:</strong></td>
                                    <td style="padding: 6px 0; font-weight: 700; color: #047857;">${farmerData.crops}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 6px 0; color: #4b5563;"><strong>Contact:</strong></td>
                                    <td style="padding: 6px 0; font-weight: 600; color: #111827;">${farmerData.phone}</td>
                                </tr>
                            </table>
                        </div>

                        <h3 style="color: #111827; font-size: 18px;">Next Steps</h3>
                        <p style="font-size: 15px;">Our agronomy team is reviewing your submission. A field officer will contact you shortly to discuss contract details, seed provision, and schedule a field assessment.</p>

                        <div style="background-color: #fff7ed; border-left: 4px solid #ea580c; padding: 15px; margin-top: 25px;">
                            <p style="margin: 0; font-size: 14px; color: #9a3412;"><strong>Important:</strong> Keep your phone accessible. Agronomists typically call between 8:00 AM and 5:00 PM, Monday through Saturday.</p>
                        </div>
                    </div>
                    
                    <div style="background-color: #1f2937; padding: 20px; text-align: center; color: #9ca3af;">
                        <p style="margin: 0; font-size: 13px; font-weight: 600; letter-spacing: 1px; color: #ffffff;">GROW WITH CERTAINTY</p>
                        <p style="margin: 8px 0 0 0; font-size: 12px;">Njoro Canning Factory (K) Ltd</p>
                    </div>
                </div>
                `
            };
            await transporter.sendMail(farmerMail);
        }
        console.log('Registration emails sent successfully');
    } catch (error) {
        console.error('Email sending failed:', error);
    }
};