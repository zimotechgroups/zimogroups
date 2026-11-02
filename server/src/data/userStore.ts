import bcrypt from 'bcryptjs';
import type { AuthUser, UserRole } from '../types.js';

export interface StoredUser extends AuthUser {
  passwordHash: string;
  createdAt: string;
}

class UserStore {
  private users: StoredUser[] = [];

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
    return true;
  }

  // Clear for tests
  clear(): void {
    this.users = [];
  }
}

export const userStore = new UserStore();
export default userStore;
