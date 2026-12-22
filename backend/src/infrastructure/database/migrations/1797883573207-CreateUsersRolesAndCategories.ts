import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateUsersRolesAndCategories1797883573207 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Roles
    await queryRunner.query(`
    CREATE TABLE roles (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      code VARCHAR(50) NOT NULL,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      CONSTRAINT uq_roles_code UNIQUE (code),
      CONSTRAINT chk_roles_code CHECK (code <> ''),
      CONSTRAINT chk_roles_name CHECK (name <> '')
    )
  `);

    // Users
    await queryRunner.query(`
    CREATE TABLE users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      role_id UUID NOT NULL,
      email VARCHAR(255) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      full_name VARCHAR(150) NOT NULL,
      phone VARCHAR(30),
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      deleted_at TIMESTAMPTZ,

      CONSTRAINT fk_users_role
        FOREIGN KEY (role_id)
        REFERENCES roles(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

      CONSTRAINT chk_users_email
        CHECK (position('@' in email) > 1 AND email = LOWER(email)),

      CONSTRAINT chk_users_password_hash
        CHECK (password_hash <> ''),

      CONSTRAINT chk_users_full_name
        CHECK (full_name <> '')
    )
  `);

    await queryRunner.query(`
    CREATE UNIQUE INDEX uq_users_email_active
    ON users (LOWER(email))
    WHERE deleted_at IS NULL
  `);

    await queryRunner.query(`
    CREATE INDEX idx_users_role_id
    ON users (role_id)
    WHERE deleted_at IS NULL
  `);

    // Categories
    await queryRunner.query(`
    CREATE TABLE categories (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      code VARCHAR(50) NOT NULL,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      CONSTRAINT uq_categories_code UNIQUE (code),
      CONSTRAINT uq_categories_name UNIQUE (name),
      CONSTRAINT chk_categories_code CHECK (code <> ''),
      CONSTRAINT chk_categories_name CHECK (name <> '')
    )
  `);

    await queryRunner.query(`
    CREATE INDEX idx_categories_is_active
    ON categories (is_active)
  `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE categories');
    await queryRunner.query('DROP TABLE users');
    await queryRunner.query('DROP TABLE roles');
  }
}
