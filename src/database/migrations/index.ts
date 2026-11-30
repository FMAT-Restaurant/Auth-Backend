import { InitialSchema1762900000000 } from './1762900000000-InitialSchema';
import { SessionVersionAndHashedTempPasswords1762900000001 } from './1762900000001-SessionVersionAndHashedTempPasswords';
import { RefreshTokenRotatedAt1762900000002 } from './1762900000002-RefreshTokenRotatedAt';

/** Migraciones en orden. Se agregan aquí las nuevas al cambiar una entidad. */
export const MIGRATIONS = [
  InitialSchema1762900000000,
  SessionVersionAndHashedTempPasswords1762900000001,
  RefreshTokenRotatedAt1762900000002,
];
