import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { InvalidStateTransitionError } from '@st-gigs/shared';
import { logger } from './logger';

/**
 * Global exception filter: never leaks stack traces or internal errors to clients.
 * Always returns a correlationId for debugging.
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();
    const correlationId =
      (req.headers['x-correlation-id'] as string | undefined) ?? crypto.randomUUID();

    if (exception instanceof InvalidStateTransitionError) {
      res.status(HttpStatus.CONFLICT).json({
        statusCode: HttpStatus.CONFLICT,
        error: 'Conflict',
        message: exception.message,
        correlationId,
      });
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      res.status(status).json(
        typeof body === 'string'
          ? { statusCode: status, message: body, correlationId }
          : { ...(body as Record<string, unknown>), statusCode: status, correlationId },
      );
      return;
    }

    logger.error({ err: exception, correlationId, path: req.url }, 'Unhandled exception');
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
      correlationId,
    });
  }
}
