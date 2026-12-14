import { Injectable } from '@angular/core';
import { SesionData } from '../models/sesion-data.model';

@Injectable({ providedIn: 'root' })
export class DbTask {
  private db: any = null;
  private dbName: string = 'gamevault.db';
  private isDbReady: boolean = false;

  private memorySessions: SesionData[] = [];

  private readonly sqlCreateSesionData: string = `
    CREATE TABLE IF NOT EXISTS sesion_data (
      user_name TEXT(8) PRIMARY KEY NOT NULL,
      password TEXT NOT NULL,
      active INTEGER NOT NULL
    );
  `;

  constructor() {}

  private async ensureMemorySessionsLoaded(): Promise<void> {
    if (this.memorySessions.length > 0) {
      return;
    }
    const storedList = await this.getStorage<SesionData[]>('sessions_mem');
    if (Array.isArray(storedList) && storedList.length > 0) {
      this.memorySessions = storedList.map((s) => ({
        user_name: String(s.user_name),
        password: String(s.password),
        active: Number(s.active),
      }));
    }
  }

  private async syncMemorySessionsStorage(): Promise<void> {
    await this.saveStorage('sessions_mem', this.memorySessions);
  }

  async setDatabase(db: any): Promise<void> {
    if (!db) {
      this.isDbReady = false;
      throw new Error('La instancia de base de datos no es válida.');
    }

    this.db = db;
    await this.createTables();
    this.isDbReady = true;
  }

  async initDatabase(sqliteInstance?: any): Promise<void> {
    if (sqliteInstance && typeof sqliteInstance.create === 'function') {
      const dbObj = await sqliteInstance.create({
        name: this.dbName,
        location: 'default',
      });
      await this.setDatabase(dbObj);
      return;
    }

    await this.ensureMemorySessionsLoaded();

    if (!this.db) {
      await this.createTables();
      this.isDbReady = true;
    }
  }

  async createTables(): Promise<void> {
    if (this.db && typeof this.db.executeSql === 'function') {
      await this.db.executeSql(this.sqlCreateSesionData, []);
    }
    this.isDbReady = true;
  }

  getDbStatus(): boolean {
    return this.isDbReady;
  }

  async hasActiveSession(): Promise<boolean> {
    const active = await this.getActiveSession();
    return active !== null;
  }

  async getActiveSession(): Promise<SesionData | null> {
    if (this.db && typeof this.db.executeSql === 'function') {
      const res = await this.db.executeSql(
        'SELECT user_name, password, active FROM sesion_data WHERE active = ? LIMIT 1',
        [1]
      );
      if (res.rows && res.rows.length > 0) {
        const row = res.rows.item(0);
        return {
          user_name: String(row.user_name),
          password: String(row.password),
          active: Number(row.active),
        };
      }
      return null;
    }

    await this.ensureMemorySessionsLoaded();

    const fromMemory = this.memorySessions.find((s) => Number(s.active) === 1);
    if (fromMemory) {
      return fromMemory;
    }

    const stored = await this.getStorage<SesionData>('sesion_activa');
    if (stored && Number(stored.active) === 1 && stored.user_name) {
      const normalized: SesionData = {
        user_name: String(stored.user_name),
        password: String(stored.password),
        active: 1,
      };
      const exists = this.memorySessions.some((s) => s.user_name === normalized.user_name);
      if (!exists) {
        this.memorySessions.push(normalized);
        await this.syncMemorySessionsStorage();
      }
      return normalized;
    }

    return null;
  }

  async validateUser(userName: string, password: string | number): Promise<SesionData | null> {
    const cleanUser = userName.trim().slice(0, 8);
    const cleanPassword = String(password ?? '').trim();

    if (!cleanUser || !cleanPassword) {
      return null;
    }

    if (this.db && typeof this.db.executeSql === 'function') {
      const res = await this.db.executeSql(
        'SELECT user_name, password, active FROM sesion_data WHERE user_name = ? AND password = ? LIMIT 1',
        [cleanUser, cleanPassword]
      );

      if (res.rows && res.rows.length > 0) {
        await this.db.executeSql('UPDATE sesion_data SET active = ?', [0]);
        await this.db.executeSql(
          'UPDATE sesion_data SET active = ? WHERE user_name = ?',
          [1, cleanUser]
        );
        await this.saveStorage('sesion_activa', {
          user_name: cleanUser,
          password: cleanPassword,
          active: 1,
        });
        return { user_name: cleanUser, password: cleanPassword, active: 1 };
      }
      return null;
    }

    await this.ensureMemorySessionsLoaded();

    const found = this.memorySessions.find(
      (s) => s.user_name === cleanUser && String(s.password) === cleanPassword
    );
    if (!found) {
      return null;
    }

    this.memorySessions = this.memorySessions.map((s) => ({
      ...s,
      active: s.user_name === cleanUser ? 1 : 0,
    }));
    await this.syncMemorySessionsStorage();

    const activeSession: SesionData = {
      user_name: cleanUser,
      password: cleanPassword,
      active: 1,
    };
    await this.saveStorage('sesion_activa', activeSession);
    return activeSession;
  }

  async registerSession(userName: string, password: string | number): Promise<SesionData> {
    const cleanUser = userName.trim().slice(0, 8);
    const cleanPassword = String(password ?? '').trim();

    if (!cleanUser || !cleanPassword) {
      throw new Error('Usuario o contraseña inválida.');
    }

    const nuevaSesion: SesionData = {
      user_name: cleanUser,
      password: cleanPassword,
      active: 1,
    };

    if (this.db && typeof this.db.executeSql === 'function') {
      await this.db.executeSql('UPDATE sesion_data SET active = ?', [0]);
      await this.db.executeSql(
        'INSERT OR REPLACE INTO sesion_data (user_name, password, active) VALUES (?, ?, ?)',
        [nuevaSesion.user_name, nuevaSesion.password, nuevaSesion.active]
      );
    } else {
      await this.ensureMemorySessionsLoaded();
      this.memorySessions = this.memorySessions.map((s) => ({ ...s, active: 0 }));
      const idx = this.memorySessions.findIndex((s) => s.user_name === nuevaSesion.user_name);
      if (idx >= 0) {
        this.memorySessions[idx] = nuevaSesion;
      } else {
        this.memorySessions.push(nuevaSesion);
      }
      await this.syncMemorySessionsStorage();
    }

    await this.saveStorage('sesion_activa', nuevaSesion);
    return nuevaSesion;
  }

  async updateSessionActive(userName: string, active: 0 | 1): Promise<void> {
    const cleanUser = userName.trim().slice(0, 8);

    if (this.db && typeof this.db.executeSql === 'function') {
      await this.db.executeSql(
        'UPDATE sesion_data SET active = ? WHERE user_name = ?',
        [active, cleanUser]
      );
    } else {
      await this.ensureMemorySessionsLoaded();
      this.memorySessions = this.memorySessions.map((s) =>
        s.user_name === cleanUser ? { ...s, active } : s
      );
      await this.syncMemorySessionsStorage();
    }

    if (active === 0) {
      await this.removeStorage('sesion_activa');
    } else {
      const current = await this.getSessionByUser(cleanUser);
      if (current) {
        await this.saveStorage('sesion_activa', { ...current, active: 1 });
      }
    }
  }

  async logoutSession(userName?: string): Promise<void> {
    const active = await this.getActiveSession();
    const targetUser = userName ?? active?.user_name;

    if (this.db && typeof this.db.executeSql === 'function') {
      if (targetUser) {
        await this.db.executeSql(
          'UPDATE sesion_data SET active = ? WHERE user_name = ?',
          [0, targetUser.trim().slice(0, 8)]
        );
      } else {
        await this.db.executeSql('UPDATE sesion_data SET active = ?', [0]);
      }
    } else {
      await this.ensureMemorySessionsLoaded();
      this.memorySessions = this.memorySessions.map((s) =>
        !targetUser || s.user_name === targetUser ? { ...s, active: 0 } : s
      );
      await this.syncMemorySessionsStorage();
    }

    await this.removeStorage('sesion_activa');
  }

  async createSession(data: SesionData): Promise<void> {
    await this.registerSession(data.user_name, data.password);
    if (data.active !== 1) {
      await this.updateSessionActive(data.user_name, 0);
    }
  }

  async getSessions(): Promise<SesionData[]> {
    if (this.db && typeof this.db.executeSql === 'function') {
      const res = await this.db.executeSql(
        'SELECT user_name, password, active FROM sesion_data',
        []
      );
      const list: SesionData[] = [];
      for (let i = 0; i < res.rows.length; i++) {
        const row = res.rows.item(i);
        list.push({
          user_name: String(row.user_name),
          password: String(row.password),
          active: Number(row.active),
        });
      }
      return list;
    }

    await this.ensureMemorySessionsLoaded();
    return [...this.memorySessions];
  }

  async getSessionByUser(userName: string): Promise<SesionData | null> {
    const cleanUser = userName.trim().slice(0, 8);
    if (this.db && typeof this.db.executeSql === 'function') {
      const res = await this.db.executeSql(
        'SELECT user_name, password, active FROM sesion_data WHERE user_name = ? LIMIT 1',
        [cleanUser]
      );
      if (res.rows && res.rows.length > 0) {
        const row = res.rows.item(0);
        return {
          user_name: String(row.user_name),
          password: String(row.password),
          active: Number(row.active),
        };
      }
      return null;
    }

    await this.ensureMemorySessionsLoaded();
    return this.memorySessions.find((s) => s.user_name === cleanUser) ?? null;
  }

  async updateSession(
    userName: string,
    changes: Partial<Pick<SesionData, 'password' | 'active'>>
  ): Promise<void> {
    const current = await this.getSessionByUser(userName);
    if (!current) {
      return;
    }
    const updated: SesionData = {
      ...current,
      password: changes.password !== undefined ? String(changes.password) : current.password,
      active: changes.active !== undefined ? Number(changes.active) : current.active,
    };

    if (this.db && typeof this.db.executeSql === 'function') {
      await this.db.executeSql(
        'UPDATE sesion_data SET password = ?, active = ? WHERE user_name = ?',
        [updated.password, updated.active, updated.user_name]
      );
    } else {
      await this.ensureMemorySessionsLoaded();
      this.memorySessions = this.memorySessions.map((s) =>
        s.user_name === updated.user_name ? updated : s
      );
      await this.syncMemorySessionsStorage();
    }

    if (updated.active === 1) {
      await this.saveStorage('sesion_activa', updated);
    } else {
      const active = await this.getStorage<SesionData>('sesion_activa');
      if (active?.user_name === updated.user_name) {
        await this.removeStorage('sesion_activa');
      }
    }
  }

  async deleteSession(userName: string): Promise<void> {
    const cleanUser = userName.trim().slice(0, 8);
    if (this.db && typeof this.db.executeSql === 'function') {
      await this.db.executeSql('DELETE FROM sesion_data WHERE user_name = ?', [cleanUser]);
    } else {
      await this.ensureMemorySessionsLoaded();
      this.memorySessions = this.memorySessions.filter((s) => s.user_name !== cleanUser);
      await this.syncMemorySessionsStorage();
    }

    const active = await this.getStorage<SesionData>('sesion_activa');
    if (active?.user_name === cleanUser) {
      await this.removeStorage('sesion_activa');
    }
  }

  async saveStorage<T>(key: string, value: T): Promise<void> {
    localStorage.setItem(`gv_${key}`, JSON.stringify(value));
  }

  async getStorage<T>(key: string): Promise<T | null> {
    const raw = localStorage.getItem(`gv_${key}`);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async updateStorage<T>(key: string, value: T): Promise<void> {
    await this.saveStorage<T>(key, value);
  }

  async removeStorage(key: string): Promise<void> {
    localStorage.removeItem(`gv_${key}`);
  }
}