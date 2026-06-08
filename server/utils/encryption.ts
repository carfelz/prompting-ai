import crypto from "crypto";

const RAW_KEY = process.env.ENCRYPTION_KEY || "default-secret-key-32-chars-long!!";
// Securely derive a 32-byte key using SHA-256 to prevent invalid key length errors
const ENCRYPTION_KEY = crypto.createHash("sha256").update(RAW_KEY).digest();
const IV_LENGTH = 16; // AES block size in bytes

/**
 * Encrypts a string using AES-256-CBC.
 * Returns the IV and ciphertext formatted as iv:ciphertext.
 */
export function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return `${iv.toString("hex")}:${encrypted}`;
}

/**
 * Decrypts a ciphertext formatted as iv:ciphertext.
 * Returns the original plain-text string.
 */
export function decrypt(text: string): string {
  const parts = text.split(":");
  const ivHex = parts.shift();
  const encryptedText = parts.join(":");
  
  if (!ivHex || !encryptedText) {
    throw new Error("Invalid encrypted text format.");
  }
  
  const iv = Buffer.from(ivHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}
