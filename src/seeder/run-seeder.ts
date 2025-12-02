import { Seeder } from './seeder';
import { CasbinManagementService } from '../security/services/casbin-management.service';
import { CasbinService } from '../security/services/casbin.service';
import { AppDataSource } from 'src/config/database.config';

async function runSeeder() {
  try {
    console.log('Initializing database connection for seeding...');
    await AppDataSource.initialize();
    
    // Crear instancias de servicios necesarios
    const casbinService = new CasbinService();
    const casbinManagementService = new CasbinManagementService(casbinService);
    
    const seeder = new Seeder(AppDataSource, casbinManagementService);
    await seeder.seed();
    
    console.log('Seeding completed successfully!');
    await AppDataSource.destroy();
  } catch (error) {
    console.error('Error during seeding:', error);
    process.exit(1);
  }
}

runSeeder();
