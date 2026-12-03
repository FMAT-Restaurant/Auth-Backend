import { Injectable } from '@nestjs/common';

export interface HealthStatus {
  status: 'healthy';
  timestamp: string;
  /** Segundos desde que arrancó el proceso (REQ-AUTH-022, #37). */
  uptime: number;
}

@Injectable()
export class AppService {
  getHello(): { status: string; service: string; version: string } {
    return {
      status: 'UP',
      service: 'fmat-auth-backend',
      version: '1.0.0',
    };
  }

  /**
   * Auth no depende de un broker de mensajería: no publica eventos de dominio
   * (decisión de arquitectura; ver ERS, architecture.md).
   */
  getHealth(): HealthStatus {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: Math.floor(process.uptime()),
    };
  }
}
