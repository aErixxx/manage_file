import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  permissions: string;
  last_login: string | null;
  created_at: string;
}

export async function GET() {
  const session = await getSession();
  if (!session || !session.permissions.includes('admin')) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const users = await query<UserRow[]>(
      'SELECT id, name, email, role, status, permissions, last_login, created_at FROM users ORDER BY created_at DESC'
    );
    
    const formatted = users.map(user => {
      let perms: string[] = ['home'];
      try {
        perms = JSON.parse(user.permissions || '["home"]');
      } catch {
        // Fallback
      }
      return {
        ...user,
        permissions: perms
      };
    });

    return NextResponse.json({ users: formatted });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session || !session.permissions.includes('admin')) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { name, email, password, role, status, permissions } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ message: 'กรุณากรอกข้อมูลให้ครบ' }, { status: 400 });
    }

    // Check duplicate email
    const existing = await query<UserRow[]>('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return NextResponse.json({ message: 'อีเมลนี้มีอยู่แล้ว' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const permsString = JSON.stringify(permissions || ['home']);
    await query(
      'INSERT INTO users (name, email, password, role, status, permissions) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hashedPassword, role || 'user', status || 'active', permsString]
    );

    return NextResponse.json({ message: 'เพิ่มผู้ใช้สำเร็จ' }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}