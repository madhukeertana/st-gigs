import crypto from 'node:crypto';

/**
 * Compute HMAC-SHA256 hex digest for Razorpay webhooks.
 */
export function computeWebhookSignature(
  rawBody: string | Buffer,
  secret: string,
): string {
  return crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');
}

/**
 * Constant-time verification of X-Razorpay-Signature header.
 * Never trust client-side payment success — always verify server-side.
 */
export function verifyWebhookSignature(
  rawBody: string | Buffer,
  signatureHeader: string | undefined,
  secret: string,
): boolean {
  if (!signatureHeader || !secret) return false;
  const expected = computeWebhookSignature(rawBody, secret);
  const sigBuf = Buffer.from(signatureHeader, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

/**
 * SHA-256 hash helper for OTPs, refresh tokens, and invite tokens.
 */
export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}
