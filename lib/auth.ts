import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';
import { query } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_change_me';

export interface JWTPayload {
  id: number;
  email: string;
  name: string;
  role: string;
  permissions: string[];
}

export function signToken(payload: Omit<JWTPayload, 'permissions'>): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });
}

export function verifyToken(token: string): Omit<JWTPayload, 'permissions'> | null {
  try {
    return jwt.verify(token, JWT_SECRET) as Omit<JWTPayload, 'permissions'>;
  } catch {
    return null;
  }
}

interface UserPermissionsQuery {
  role: string;
  permissions: string;
}

export async function getSession(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  if (!token) return null;
  
  const decrypted = verifyToken(token);
  if (!decrypted) return null;

  try {
    const users = await query<UserPermissionsQuery[]>(
      'SELECT role, permissions FROM users WHERE id = ? LIMIT 1',
      [decrypted.id]
    );
    if (users && users.length > 0) {
      let permissions: string[] = ['home'];
      try {
        permissions = JSON.parse(users[0].permissions || '["home"]');
      } catch {
        // Fallback if parsing fails
      }
      return {
        ...decrypted,
        role: users[0].role,
        permissions,
      };
    }
  } catch (error) {
    console.error('Error fetching session permissions:', error);
  }

  return {
    ...decrypted,
    permissions: ['home'],
  };
}
