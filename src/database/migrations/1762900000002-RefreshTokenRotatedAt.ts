import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Columna `rotatedAt` en refresh_tokens para detectar la reutilización de un
 * refresh token ya rotado. Es idempotente.
 */
export class RefreshTokenRotatedAt1762900000002 implements MigrationInterface {
  name = 'RefreshTokenRotatedAt1762900000002';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "refresh_tokens" ADD COLUMN IF NOT EXISTS "rotatedAt" TIMESTAMP NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "refresh_tokens" DROP COLUMN IF EXISTS "rotatedAt"`);
  }
}
