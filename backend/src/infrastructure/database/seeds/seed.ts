import argon2 from 'argon2';

import { AppDataSource } from '../data-source.js';

const roles = [
  { code: 'admin', name: 'Administrador' },
  { code: 'operator', name: 'Funcionario' },
  { code: 'citizen', name: 'Ciudadano' },
];

const categories = [
  { code: 'pothole', name: 'Huecos' },
  { code: 'road_damage', name: 'Daños en vías' },
  { code: 'lighting', name: 'Alumbrado público' },
  { code: 'waste', name: 'Basuras' },
  { code: 'drainage', name: 'Drenajes y alcantarillado' },
  { code: 'signage', name: 'Señalización vial' },
];

const users = [
  {
    email: 'admin@example.com',
    fullName: 'Administrador Demo',
    role: 'admin',
  },
  {
    email: 'operator@example.com',
    fullName: 'Funcionario Demo',
    role: 'operator',
  },
  {
    email: 'citizen@example.com',
    fullName: 'Ciudadano Demo',
    role: 'citizen',
  },
];

async function seed(): Promise<void> {
  const environment = process.env.NODE_ENV;
  const password = process.env.SEED_DEMO_PASSWORD;

  if (environment !== 'development' && environment !== 'test') {
    throw new Error('Demo seeds are only allowed in development or test');
  }

  if (!password || password.length < 12) {
    throw new Error('SEED_DEMO_PASSWORD must contain at least 12 characters');
  }

  try {
    await AppDataSource.initialize();

    await AppDataSource.transaction(async (manager) => {
      // Seed roles
      for (const role of roles) {
        await manager.query(
          `
          INSERT INTO roles (code, name)
          VALUES ($1, $2)
          ON CONFLICT (code) DO NOTHING
          `,
          [role.code, role.name],
        );
      }

      console.log('Roles seeded successfully');

      // Seed categories
      for (const category of categories) {
        await manager.query(
          `
          INSERT INTO categories (code, name)
          VALUES ($1, $2)
          ON CONFLICT (code) DO NOTHING
          `,
          [category.code, category.name],
        );
      }

      console.log('Categories seeded successfully');

      // Seed demo users
      for (const user of users) {
        const passwordHash = await argon2.hash(password);

        await manager.query(
          `
          INSERT INTO users (
            role_id,
            email,
            password_hash,
            full_name
          )
          SELECT id, $1, $2, $3
          FROM roles
          WHERE code = $4
          ON CONFLICT DO NOTHING
          `,
          [user.email, passwordHash, user.fullName, user.role],
        );
      }

      console.log('Demo users seeded successfully');
    });

    console.log('Database seed completed successfully');
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

await seed().catch((error: unknown) => {
  console.error('Database seed failed', error);
  process.exitCode = 1;
});
