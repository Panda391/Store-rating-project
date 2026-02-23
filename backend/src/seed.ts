import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import { User, UserRole } from './entities/user.entity';
import { Store } from './entities/store.entity';
import { Rating } from './entities/rating.entity';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'store_rating',
  entities: [User, Store, Rating],
  synchronize: true,
});

async function seed() {
  await AppDataSource.initialize();
  console.log('Database connected');

  const userRepo = AppDataSource.getRepository(User);
  const storeRepo = AppDataSource.getRepository(Store);

  // Create admin
  const adminExists = await userRepo.findOne({ where: { email: 'admin@storerating.com' } });
  if (!adminExists) {
    const admin = userRepo.create({
      name: 'System Administrator User',
      email: 'admin@storerating.com',
      password: await bcrypt.hash('Admin@123', 10),
      address: '123 Admin Street, System City',
      role: UserRole.ADMIN,
    });
    await userRepo.save(admin);
    console.log('Admin user created: admin@storerating.com / Admin@123');
  }

  // Create a store owner
  const ownerExists = await userRepo.findOne({ where: { email: 'owner@storerating.com' } });
  if (!ownerExists) {
    const owner = userRepo.create({
      name: 'Store Owner Test Account',
      email: 'owner@storerating.com',
      password: await bcrypt.hash('Owner@123', 10),
      address: '456 Owner Lane, Store Town',
      role: UserRole.STORE_OWNER,
    });
    const savedOwner = await userRepo.save(owner);

    // Create a store for the owner
    const store = storeRepo.create({
      name: 'Sample Store For Testing',
      email: 'samplestore@example.com',
      address: '789 Store Boulevard, Shopping District',
      ownerId: savedOwner.id,
    });
    await storeRepo.save(store);
    console.log('Store owner created: owner@storerating.com / Owner@123');
  }

  // Create a normal user
  const userExists = await userRepo.findOne({ where: { email: 'user@storerating.com' } });
  if (!userExists) {
    const user = userRepo.create({
      name: 'Normal User Test Account',
      email: 'user@storerating.com',
      password: await bcrypt.hash('User@1234', 10),
      address: '321 User Avenue, Regular City',
      role: UserRole.USER,
    });
    await userRepo.save(user);
    console.log('Normal user created: user@storerating.com / User@1234');
  }

  await AppDataSource.destroy();
  console.log('Seeding complete!');
}

seed().catch(console.error);
