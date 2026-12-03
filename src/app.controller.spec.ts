import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return service info', () => {
      const response = appController.getHello();
      expect(response).toHaveProperty('status', 'UP');
      expect(response).toHaveProperty('service', 'fmat-auth-backend');
      expect(response).toHaveProperty('version', '1.0.0');
    });

    it('should return health status', () => {
      const response = appController.getHealth();
      expect(response).toHaveProperty('status', 'healthy');
      // Auth no depende de un broker: /health no reporta RabbitMQ.
      expect(response).not.toHaveProperty('dependencies');
      expect(new Date(response.timestamp).toString()).not.toBe('Invalid Date');
    });

    it('[#37] incluye uptime en segundos enteros (REQ-AUTH-022)', () => {
      const spy = jest.spyOn(process, 'uptime').mockReturnValue(125.9);
      const response = appController.getHealth();
      expect(response.uptime).toBe(125);
      spy.mockRestore();
      expect(Number.isInteger(appController.getHealth().uptime)).toBe(true);
    });
  });
});
