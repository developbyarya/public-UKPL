import { sendVerificationEmail } from "./email";
import { generateVerificationCode } from "./email_verification";
import * as Sentry from "@sentry/nextjs";
import { saveVerificationCode } from "./email_verification";


export async function sendVerificationCode(email: string) {
    try {
        const code = generateVerificationCode();
        await saveVerificationCode(email, code.toString());
        await sendVerificationEmail(email, code.toString());
        return true;
    } catch (error) {
        console.error(error);
        Sentry.captureException(error);
        return false;
    }
}