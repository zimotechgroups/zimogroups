import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import type { AuthUser, UserRole } from '../types.js';

export interface StoredUser extends AuthUser {
  passwordHash: string;
  createdAt: string;
}

const STORAGE_DIR = path.resolve(process.cwd(), 'server/storage/private');
const USERS_FILE = path.join(STORAGE_DIR, 'users.json');

class UserStore {
  private users: StoredUser[] = [];

  constructor() {
    this.loadFromDisk();
    if (this.users.length === 0 && process.env.NODE_ENV !== 'test') {
      this.seedDefaultAdmin();
    }
  }

  private loadFromDisk(): void {
    try {
      if (fs.existsSync(USERS_FILE)) {
        const raw = fs.readFileSync(USERS_FILE, 'utf-8');
        this.users = JSON.parse(raw);
      }
    } catch (e) {
      console.warn('[USER STORE] Could not load users from disk, using in-memory store:', e);
    }
  }

  private saveToDisk(): void {
    if (process.env.NODE_ENV === 'test') return;
    try {
      if (!fs.existsSync(STORAGE_DIR)) {
        fs.mkdirSync(STORAGE_DIR, { recursive: true });
      }
      fs.writeFileSync(USERS_FILE, JSON.stringify(this.users, null, 2), 'utf-8');
    } catch (e) {
      console.error('[USER STORE] Failed to save users to disk:', e);
    }
  }

  private seedDefaultAdmin(): void {
    try {
      // Sync hash so admin is available immediately
      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync('ZimoAdmin@2026!', salt);
      this.users.push({
        id: 'USR-ADMIN-001',
        email: 'admin@zimogroups.com',
        name: 'ZIMO Estate Administrator',
        role: 'superadmin',
        passwordHash,
        createdAt: '2026-01-01T00:00:00.000Z',
      });
      this.saveToDisk();
    } catch (e) {
      console.error('[USER STORE] Failed to seed default administrator:', e);
    }
  }

  /**
   * Register a new user with hashed password
   * Password policy: min 8 characters, at least 1 uppercase, 1 lowercase, 1 number, 1 special character
   */
  async createUser(params: {
    email: string;
    password: string;
    name: string;
    role: UserRole;
  }): Promise<AuthUser> {
    const existing = this.users.find(
      (u) => u.email.toLowerCase() === params.email.trim().toLowerCase()
    );
    if (existing) {
      throw new Error('A user with this email address already exists.');
    }

    // Strong password policy validation
    const password = params.password;
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[!@#$%^&*(),.?":{}|<>]/.test(password)
    ) {
      throw new Error(
        'Password does not meet complexity requirements: Minimum 8 characters, with at least one uppercase letter, one lowercase letter, one number, and one special character.'
      );
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser: StoredUser = {
      id: `USR-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      email: params.email.trim().toLowerCase(),
      name: params.name.trim(),
      role: params.role,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    this.users.push(newUser);
    this.saveToDisk();
    return {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
    };
  }

  async findByEmail(email: string): Promise<StoredUser | undefined> {
    return this.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  }

  async findById(id: string): Promise<StoredUser | undefined> {
    return this.users.find((u) => u.id === id);
  }

  async count(): Promise<number> {
    return this.users.length;
  }

  async verifyPassword(storedUser: StoredUser, passwordAttempt: string): Promise<boolean> {
    return bcrypt.compare(passwordAttempt, storedUser.passwordHash);
  }

  /**
   * Updates an existing user's password with full complexity validation and hashing
   */
  async updatePassword(userId: string, newPassword: string): Promise<boolean> {
    const user = this.users.find((u) => u.id === userId);
    if (!user) {
      return false;
    }

    if (
      newPassword.length < 8 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword) ||
      !/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)
    ) {
      throw new Error(
        'Password does not meet complexity requirements: Minimum 8 characters, with at least one uppercase letter, one lowercase letter, one number, and one special character.'
      );
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    this.saveToDisk();
    return true;
  }

  // Clear for tests
  clear(): void {
    this.users = [];
  }
}

export const userStore = new UserStore();
export default userStore;
