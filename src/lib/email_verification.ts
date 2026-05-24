import redis from "./redis";

function generateVerificationCode() {
    return Math.floor(100000 + Math.random() * 900000);
}

async function saveVerificationCode(email: string, code: string) {

    await redis.set(email, code, 'EX', 60 * 10);
}

async function verifyVerificationCode(email: string, code: string) {
    const savedCode = await redis.get(email);
    if (savedCode !== code) {
        throw new Error("Invalid verification code");
    }
    await redis.del(email);
    return true;
}

export { generateVerificationCode, saveVerificationCode, verifyVerificationCode };