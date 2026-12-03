import { BadRequestException } from '@nestjs/common';
import { buildValidationPipe } from './validation-pipe.config';
import { LoginDto } from '../../auth/dto/login.dto';
import { UpdateStaffDto } from '../../staff/dto/update-staff.dto';

describe('[OBS-M-02] ValidationPipe global', () => {
  const pipe = buildValidationPipe();
  const body = (metatype: new () => object) => ({ type: 'body' as const, metatype });

  it('rechaza con 400 un campo que el DTO no declara', async () => {
    const error = await pipe
      .transform({ identifier: 'M000001', password: 'Secreta123!', isAdmin: true }, body(LoginDto))
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(BadRequestException);
    expect((error as BadRequestException).getResponse()).toEqual(
      expect.objectContaining({ message: ['property isAdmin should not exist'] }),
    );
  });

  it('acepta el payload que envía el frontend al editar un colaborador', async () => {
    const payload = { firstName: 'Ana', lastName: 'Ruiz', roles: ['MESERO'], isActive: true };
    await expect(pipe.transform(payload, body(UpdateStaffDto))).resolves.toEqual(payload);
  });
});
