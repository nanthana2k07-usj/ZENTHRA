import { User } from '../types';

const STORAGE_USERS_KEY = 'zenthra_users_db';
const STORAGE_CURRENT_USER_KEY = 'zenthra_current_user';

export interface RegisterUserPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
}

class AuthService {
  private users: User[] = [];

  constructor() {
    this.loadUsers();
    // Default demo user if none exists
    if (this.users.length === 0) {
      const demoUser: User = {
        id: 'usr_demo_001',
        name: 'Lakshmi Devi',
        email: 'artisan@zenthra.io',
        phone: '+91 98765 43210',
      };
      this.users.push(demoUser);
      this.saveUsers();
    }
  }

  private loadUsers() {
    try {
      const data = localStorage.getItem(STORAGE_USERS_KEY);
      if (data) {
        this.users = JSON.parse(data);
      }
    } catch {
      this.users = [];
    }
  }

  private saveUsers() {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(this.users));
  }

  public createAccount(payload: RegisterUserPayload): User {
    const existing = this.users.find(u => u.email.toLowerCase() === payload.email.toLowerCase());
    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    const newUser: User = {
      id: `usr_${Date.now()}`,
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
    };

    this.users.push(newUser);
    this.saveUsers();
    this.setCurrentUser(newUser);

    return newUser;
  }

  public signIn(email: string, pass: string): User {
    const user = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      throw new Error('Invalid email address or password.');
    }
    this.setCurrentUser(user);
    return user;
  }

  public demoSignIn(): User {
    const demoUser = this.users.find(u => u.email === 'artisan@zenthra.io') || this.users[0];
    this.setCurrentUser(demoUser);
    return demoUser;
  }

  public getCurrentUser(): User | null {
    try {
      const data = localStorage.getItem(STORAGE_CURRENT_USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  public setCurrentUser(user: User | null) {
    if (user) {
      localStorage.setItem(STORAGE_CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
    }
  }

  public signOut() {
    localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
  }
}

export const authService = new AuthService();
