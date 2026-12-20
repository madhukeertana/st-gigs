import pino from 'pino';

export const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      '*.password',
      '*.passwordHash',
      '*.otp',
      '*.code',
      '*.token',
      '*.refreshToken',
      '*.accessToken',
      '*.email',
      '*.phone',
      '*.gstin',
    ],
    censor: '[REDACTED]',
  },
});
