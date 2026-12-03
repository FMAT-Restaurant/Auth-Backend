import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { IsPersonName } from '../../common/validation/name.validation';
import { IsPhone } from '../../common/validation/phone.validation';

export class UpdateProfileDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @MaxLength(100, { message: 'El nombre no puede exceder 100 caracteres' })
  @IsPersonName()
  firstName!: string;

  @IsString()
  @IsNotEmpty({ message: 'Los apellidos son obligatorios' })
  @MaxLength(100, { message: 'Los apellidos no pueden exceder 100 caracteres' })
  @IsPersonName()
  lastName!: string;

  @IsString()
  @IsOptional()
  @MaxLength(30, { message: 'El teléfono no puede exceder 30 caracteres' })
  @IsPhone()
  phone?: string;
}
