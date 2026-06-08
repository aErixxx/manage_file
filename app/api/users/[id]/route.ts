import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || !session.permissions.includes('admin')) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const { name, email, password, role, status, permissions } = await req.json();

    if (!name || !email) {
      return NextResponse.json({ message: 'กรุณากรอกข้อมูลให้ครบ' }, { status: 400 });
    }

    const permissionsString = JSON.stringify(permissions || ['home']);

    if (password && password.trim() !== '') {
      const hashedPassword = await bcrypt.hash(password, 12);
      await query(
        'UPDATE users SET name=?, email=?, password=?, role=?, status=?, permissions=? WHERE id=?',
        [name, email, hashedPassword, role, status, permissionsString, id]
      );
    } else {
      await query(
        'UPDATE users SET name=?, email=?, role=?, status=?, permissions=? WHERE id=?',
        [name, email, role, status, permissionsString, id]
      );
    }

    return NextResponse.json({ message: 'อัปเดตผู้ใช้สำเร็จ' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;

    // Prevent deleting yourself
    if (Number(id) === session.id) {
      return NextResponse.json({ message: 'ไม่สามารถลบบัญชีตัวเองได้' }, { status: 400 });
    }

    await query('DELETE FROM users WHERE id = ?', [id]);
    return NextResponse.json({ message: 'ลบผู้ใช้สำเร็จ' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
