import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Verify presence of keys, fallback to Mock Client if not set
export const isMockMode = !supabaseUrl || !supabaseAnonKey;

// Mock database storage in localStorage
class LocalMockDB {
  private getStorage(key: string): any[] {
    if (typeof window === 'undefined') return [];
    const val = localStorage.getItem(`trace_mock_${key}`);
    return val ? JSON.parse(val) : [];
  }

  private setStorage(key: string, data: any[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`trace_mock_${key}`, JSON.stringify(data));
  }

  insert(table: string, data: any) {
    const list = this.getStorage(table);
    const newRecord = { id: Math.random().toString(36).substr(2, 9), created_at: new Date().toISOString(), ...data };
    list.push(newRecord);
    this.setStorage(table, list);
    return { data: [newRecord], error: null };
  }

  select(table: string, filter?: { [key: string]: any }) {
    let list = this.getStorage(table);
    if (filter) {
      list = list.filter(item => {
        return Object.entries(filter).every(([k, v]) => item[k] === v);
      });
    }
    return { data: list, error: null };
  }
}

const mockDB = new LocalMockDB();

// Mock Auth system matching the Supabase JS client shape
const mockAuth = {
  signUp: async ({ email, password, options }: any) => {
    if (typeof window === 'undefined') return { data: { user: null }, error: null };
    const users = JSON.parse(localStorage.getItem('trace_mock_users') || '[]');
    if (users.find((u: any) => u.email === email)) {
      return { data: { user: null }, error: { message: 'User already exists.' } };
    }
    const newUser = { id: Math.random().toString(36).substr(2, 9), email, user_metadata: options?.data || {} };
    users.push({ ...newUser, password });
    localStorage.setItem('trace_mock_users', JSON.stringify(users));
    
    // Auto login on signup for smoother hackathon demo flow
    const session = { access_token: 'mock-jwt-token', user: newUser };
    localStorage.setItem('trace_mock_session', JSON.stringify(session));
    return { data: { user: newUser, session }, error: null };
  },

  signInWithPassword: async ({ email, password }: any) => {
    if (typeof window === 'undefined') return { data: { session: null }, error: null };
    const users = JSON.parse(localStorage.getItem('trace_mock_users') || '[]');
    const user = users.find((u: any) => u.email === email && u.password === password);
    if (!user) {
      return { data: { session: null }, error: { message: 'Invalid credentials. Hint: In mock mode, any new credentials registered via Sign Up can log in, or use guest@trace.org / guest123.' } };
    }
    const cleanUser = { id: user.id, email: user.email, user_metadata: user.user_metadata || {} };
    const session = { access_token: 'mock-jwt-token', user: cleanUser };
    localStorage.setItem('trace_mock_session', JSON.stringify(session));
    return { data: { session, user: cleanUser }, error: null };
  },

  signOut: async () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('trace_mock_session');
    }
    return { error: null };
  },

  getSession: async () => {
    if (typeof window === 'undefined') return { data: { session: null }, error: null };
    const sessionStr = localStorage.getItem('trace_mock_session');
    return { data: { session: sessionStr ? JSON.parse(sessionStr) : null }, error: null };
  },

  getUser: async () => {
    if (typeof window === 'undefined') return { data: { user: null }, error: null };
    const sessionStr = localStorage.getItem('trace_mock_session');
    if (!sessionStr) return { data: { user: null }, error: null };
    return { data: { user: JSON.parse(sessionStr).user }, error: null };
  },

  onAuthStateChange: (callback: any) => {
    // Basic subscriber model for client authentication updates
    const handleStorageChange = () => {
      const sessionStr = localStorage.getItem('trace_mock_session');
      const session = sessionStr ? JSON.parse(sessionStr) : null;
      const event = session ? 'SIGNED_IN' : 'SIGNED_OUT';
      callback(event, session);
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange);
      // Fire immediately
      const sessionStr = localStorage.getItem('trace_mock_session');
      const session = sessionStr ? JSON.parse(sessionStr) : null;
      const event = session ? 'SIGNED_IN' : 'SIGNED_OUT';
      setTimeout(() => callback(event, session), 10);
    }

    return {
      data: {
        subscription: {
          unsubscribe: () => {
            if (typeof window !== 'undefined') {
              window.removeEventListener('storage', handleStorageChange);
            }
          }
        }
      }
    };
  }
};

// Create the dynamic client
export const supabase = isMockMode
  ? ({
      auth: mockAuth,
      from: (table: string) => ({
        select: (columns = '*') => ({
          eq: (key: string, value: any) => {
            const result = mockDB.select(table, { [key]: value });
            return Promise.resolve(result);
          },
          order: (column: string, { ascending = true } = {}) => {
            const { data } = mockDB.select(table);
            const sorted = [...data].sort((a, b) => {
              const valA = a[column];
              const valB = b[column];
              return ascending ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
            });
            return Promise.resolve({ data: sorted, error: null });
          },
          then: (onfulfilled: any) => {
            return Promise.resolve(mockDB.select(table)).then(onfulfilled);
          }
        }),
        insert: (data: any) => ({
          select: () => {
            const result = mockDB.insert(table, data);
            return Promise.resolve(result);
          },
          then: (onfulfilled: any) => {
            const result = mockDB.insert(table, data);
            return Promise.resolve(result).then(onfulfilled);
          }
        })
      })
    } as any)
  : createClient(supabaseUrl!, supabaseAnonKey!);

// Add default guest & admin credentials inside mock mode for instant evaluation
if (typeof window !== 'undefined' && isMockMode) {
  const users = JSON.parse(localStorage.getItem('trace_mock_users') || '[]');
  let updated = false;

  const guestIndex = users.findIndex((u: any) => u.email === 'guest@trace.org');
  if (guestIndex === -1) {
    users.push({
      id: 'guest-uid-001',
      email: 'guest@trace.org',
      password: 'guest123',
      user_metadata: { name: 'Guest Auditor', role: 'user' }
    });
    updated = true;
  } else if (!users[guestIndex].user_metadata || users[guestIndex].user_metadata.role !== 'user') {
    users[guestIndex].user_metadata = { ...(users[guestIndex].user_metadata || {}), name: 'Guest Auditor', role: 'user' };
    updated = true;
  }

  const adminIndex = users.findIndex((u: any) => u.email === 'admin@trace.org');
  if (adminIndex === -1) {
    users.push({
      id: 'admin-uid-999',
      email: 'admin@trace.org',
      password: 'admin123',
      user_metadata: { name: 'System Administrator', role: 'admin' }
    });
    updated = true;
  } else if (!users[adminIndex].user_metadata || users[adminIndex].user_metadata.role !== 'admin') {
    users[adminIndex].user_metadata = { ...(users[adminIndex].user_metadata || {}), name: 'System Administrator', role: 'admin' };
    updated = true;
  }

  if (updated) {
    localStorage.setItem('trace_mock_users', JSON.stringify(users));
  }
}
