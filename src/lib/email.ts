import nodemailer from "nodemailer";
import { renderVerificationEmail } from "./email_templates/verificatin";

export const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export async function sendGeneralEmail(email: string, subject: string, body: string) {
    await transporter.sendMail({
        from: "Veternity No Reply <" + process.env.EMAIL_USER + ">",
        to: email,
        subject: subject,
        html: body,
    });
}

export async function sendVerificationEmail(email: string, code: string) {
    const body = renderVerificationEmail(code, email);
    await sendGeneralEmail(email, "Verifikasi Email", body);
}