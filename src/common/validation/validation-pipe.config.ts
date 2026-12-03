import { ValidationPipe } from '@nestjs/common';

/**
 * ValidationPipe global (main.ts y pruebas HTTP).
 *
 * `forbidNonWhitelisted` (OBS-M-02): un campo que el DTO no declara responde 400
 * en lugar de descartarse en silencio, así el cliente se entera de que envió algo
 * que el servicio no acepta (por ejemplo `roles` o `isAdmin` en el login).
 */
export function buildValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });
}
