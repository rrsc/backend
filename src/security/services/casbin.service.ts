import { Injectable, OnModuleInit } from '@nestjs/common';
import { newEnforcer, newModel } from 'casbin';
import TypeORMAdapter from 'typeorm-adapter';

@Injectable()
export class CasbinService implements OnModuleInit {
  private enforcer: any;

  async onModuleInit() {
    await this.init();
  }

  async init() {
    try {
      // Modelo embebido en el código para evitar problemas de ruta
      const model = newModel();
      model.addDef('r', 'r', 'sub, obj, act');
      model.addDef('p', 'p', 'sub, obj, act');
      model.addDef('g', 'g', '_, _');
      model.addDef('e', 'e', 'some(where (p.eft == allow))');
      model.addDef('m', 'm', 'g(r.sub, p.sub) && keyMatch(r.obj, p.obj) && regexMatch(r.act, p.act)');

      const adapter = await TypeORMAdapter.newAdapter({
        type: 'postgres',
        host: process.env.DB_HOST,
        port: parseInt(process.env.DB_PORT || '5432'),
        username: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
      });

      this.enforcer = await newEnforcer(model, adapter);
      await this.enforcer.loadPolicy();
      
      console.log('Casbin initialized successfully');
    } catch (error) {
      console.error('Error initializing Casbin:', error);
      // No lanzar error para que la aplicación pueda iniciar
    }
  }

  async checkPermission(sub: string, obj: string, act: string): Promise<boolean> {
    if (!this.enforcer) {
      await this.init();
    }
    return this.enforcer.enforce(sub, obj, act);
  }

  async addPolicy(sub: string, obj: string, act: string): Promise<boolean> {
    if (!this.enforcer) {
      await this.init();
    }
    return this.enforcer.addPolicy(sub, obj, act);
  }

  async removePolicy(sub: string, obj: string, act: string): Promise<boolean> {
    if (!this.enforcer) {
      await this.init();
    }
    return this.enforcer.removePolicy(sub, obj, act);
  }

  async getRolesForUser(user: string): Promise<string[]> {
    if (!this.enforcer) {
      await this.init();
    }
    return this.enforcer.getRolesForUser(user);
  }

  async addRoleForUser(user: string, role: string): Promise<boolean> {
    if (!this.enforcer) {
      await this.init();
    }
    return this.enforcer.addRoleForUser(user, role);
  }

  async deleteRoleForUser(user: string, role: string): Promise<boolean> {
    if (!this.enforcer) {
      await this.init();
    }
    return this.enforcer.deleteRoleForUser(user, role);
  }
}
