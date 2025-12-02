import { AppDataSource } from '../src/config/database.config';
import { Seeder } from '../src/seeder/seeder';

async function setupDatabase() {
  try {
    console.log('Initializing database connection...');
    await AppDataSource.initialize();
    
    console.log('Dropping existing schema...');
    await AppDataSource.dropDatabase();
    
    console.log('Creating new schema...');
    await AppDataSource.synchronize();
    
    console.log('Running seeders...');
    const seeder = new Seeder(AppDataSource);
    await seeder.seed();
    
    console.log('Database setup completed successfully!');
    await AppDataSource.destroy();
  } catch (error) {
    console.error('Error during database setup:', error);
    process.exit(1);
  }
}

setupDatabase();
