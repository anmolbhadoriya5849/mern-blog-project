import nodemailer from 'nodemailer';
import { Welcome_Email_Template, Verification_Email_Template } from '../middlewares/emailTemplate.js';


const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: "technoanmol5849@gmail.com", 
    pass: "rkrb tgvb vtey kund",
  },
});

const sendEmail = async (email: string, verificationCode: string) => {
    try {
        const info = await transporter.sendMail({
            from: '"AB Blogs" <technoanmol5849@gmail.com>', // sender address
            to: email, // list of receivers
            subject: "Verify your email", // Subject line
            text: "Verify your email", // plain‑text body
            html: Verification_Email_Template.replace("{verificationCode}", verificationCode), // HTML body
        });
    } catch (error: any) {
        console.log("Error occurred. " + error.message);
        throw new Error('Email not sent');
    }
}

export default sendEmail;