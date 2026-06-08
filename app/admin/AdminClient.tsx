'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user';
  status: 'active' | 'inactive';
  last_login: string | null;
  created_at: string;
  permissions?: string[];
}

interface Session {
  id: number;
  name: string;
  email: string;
  role: string;
}

const emptyForm = {
  name: '',
  email: '',
  password: '',
  role: 'user' as 'admin' | 'user',
  status: 'active' as 'active' | 'inactive',
  permissions: ['home'] as string[],
};

export default function AdminClient({ session }: { session: Session }) {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // Modal state
  const [modal, setModal] = useState<'add' | 'edit' | 'delete' | 'permissions' | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [permissionForm, setPermissionForm] = useState<string[]>([]);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users');
      if (res.status === 401) { router.push('/login'); return; }
      const data = await res.json();
      setUsers(data.users || []);
    } catch {
      showToast('โหลดข้อมูลไม่สำเร็จ', 'error');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  function showToast(msg: string, type: 'success' | 'error') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }

  function openAdd() {
    setForm(emptyForm);
    setFormError('');
    setModal('add');
  }

  function openEdit(user: User) {
    setSelectedUser(user);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      status: user.status,
      permissions: user.permissions || ['home'],
    });
    setFormError('');
    setModal('edit');
  }

  function openDelete(user: User) {
    setSelectedUser(user);
    setModal('delete');
  }

  function openPermissions(user: User) {
    setSelectedUser(user);
    setPermissionForm(user.permissions || ['home']);
    setFormError('');
    setModal('permissions');
  }

  function togglePermission(perm: string) {
    setPermissionForm(prev =>
      prev.includes(perm) ? prev.filter(p => p !== perm) : [...prev, perm]
    );
  }

  async function handleSavePermissions() {
    if (!selectedUser) return;
    setFormLoading(true); setFormError('');
    try {
      const res = await fetch(`/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: selectedUser.name,
          email: selectedUser.email,
          role: selectedUser.role,
          status: selectedUser.status,
          permissions: permissionForm,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setFormError(data.message); return; }
      setModal(null);
      showToast('อัปเดตสิทธิ์สำเร็จ', 'success');
      fetchUsers();
      router.refresh(); // re-fetch server session so Navbar updates instantly
    } catch { setFormError('เกิดข้อผิดพลาด'); }
    finally { setFormLoading(false); }
  }

  async function handleSubmitAdd() {
    if (!form.name || !form.email || !form.password) {
      setFormError('กรุณากรอกข้อมูลให้ครบ'); return;
    }
    setFormLoading(true); setFormError('');
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setFormError(data.message); return; }
      setModal(null);
      showToast('เพิ่มผู้ใช้สำเร็จ', 'success');
      fetchUsers();
    } catch { setFormError('เกิดข้อผิดพลาด'); }
    finally { setFormLoading(false); }
  }

  async function handleSubmitEdit() {
    if (!form.name || !form.email) {
      setFormError('กรุณากรอกข้อมูลให้ครบ'); return;
    }
    setFormLoading(true); setFormError('');
    try {
      const res = await fetch(`/api/users/${selectedUser?.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setFormError(data.message); return; }
      setModal(null);
      showToast('อัปเดตผู้ใช้สำเร็จ', 'success');
      fetchUsers();
    } catch { setFormError('เกิดข้อผิดพลาด'); }
    finally { setFormLoading(false); }
  }

  async function handleDelete() {
    setFormLoading(true);
    try {
      const res = await fetch(`/api/users/${selectedUser?.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) { showToast(data.message, 'error'); setModal(null); return; }
      setModal(null);
      showToast('ลบผู้ใช้สำเร็จ', 'success');
      fetchUsers();
    } catch { showToast('เกิดข้อผิดพลาด', 'error'); }
    finally { setFormLoading(false); }
  }

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'all' || u.role === filterRole;
    const matchStatus = filterStatus === 'all' || u.status === filterStatus;
    return matchSearch && matchRole && matchStatus;
  });

  return (
    <div className="flex min-h-screen bg-[#05070c] text-white font-sans">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl text-sm font-medium transition-all
          ${toast.type === 'success' ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
          {toast.type === 'success'
            ? <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
            : <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
          }
          {toast.msg}
        </div>
      )}

      {/* Navbar */}
      <Navbar session={session} />
      <div className="flex-1 overflow-x-hidden">

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Page title */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">จัดการผู้ใช้งาน</h1>
          <p className="text-slate-400 text-sm mt-1">เพิ่ม แก้ไข และลบผู้ใช้ในระบบ</p>
        </div>


        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <input
            type="text"
            placeholder="ค้นหาชื่อหรืออีเมล..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 bg-[#121524] border border-white/[0.07] text-white placeholder-slate-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
          />
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="bg-[#121524] border border-white/[0.07] text-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition"
          >
            <option value="all">บทบาท: ทั้งหมด</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-[#121524] border border-white/[0.07] text-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition"
          >
            <option value="all">สถานะ: ทั้งหมด</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition shadow-lg shadow-cyan-500/20 whitespace-nowrap"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            เพิ่มผู้ใช้
          </button>
        </div>

        {/* Table */}
        <div className="bg-[#121524] border border-white/[0.07] rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20 text-slate-500">
              <svg className="animate-spin w-6 h-6 mr-3" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              กำลังโหลด...
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <svg className="w-10 h-10 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>
              ไม่พบผู้ใช้งาน
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    <th className="text-left text-slate-500 font-medium px-6 py-4">ผู้ใช้งาน</th>
                    <th className="text-left text-slate-500 font-medium px-6 py-4">บทบาท</th>
                    <th className="text-left text-slate-500 font-medium px-6 py-4">สถานะ</th>
                    <th className="text-left text-slate-500 font-medium px-6 py-4">เข้าใช้งานล่าสุด</th>
                    <th className="text-left text-slate-500 font-medium px-6 py-4">วันที่สร้าง</th>
                    <th className="text-center text-slate-500 font-medium px-6 py-4">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {filtered.map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.02] transition group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-300 font-semibold text-sm shrink-0">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="text-white font-medium">{user.name}</div>
                            <div className="text-slate-500 text-xs mt-0.5">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium
                          ${user.role === 'admin'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'}`}>
                          {user.role === 'admin' ? '🧑‍💼 Admin' : '👤 User'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium
                          ${user.status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-400' : 'bg-red-400'}`} />
                          {user.status === 'active' ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs">
                        {user.last_login ? (
                          <span className="text-slate-300">
                            {new Date(user.last_login).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
                            <span className="block text-slate-500">
                              {new Date(user.last_login).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </span>
                        ) : (
                          <span className="text-slate-600">ยังไม่เคยเข้า</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-xs">
                        {new Date(user.created_at).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openPermissions(user)}
                            className="flex items-center gap-1.5 text-xs text-cyan-400 hover:text-white bg-cyan-500/10 hover:bg-cyan-600 border border-cyan-500/20 px-3 py-1.5 rounded-lg transition"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>
                            สิทธิ์
                          </button>
                          <button
                            onClick={() => openEdit(user)}
                            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] px-3 py-1.5 rounded-lg transition"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" /></svg>
                            แก้ไข
                          </button>
                          <button
                            onClick={() => openDelete(user)}
                            disabled={user.id === session.id}
                            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-red-400 bg-white/[0.03] hover:bg-red-500/10 border border-white/[0.06] hover:border-red-500/20 px-3 py-1.5 rounded-lg transition disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>
                            ลบ
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <p className="text-xs text-slate-600 mt-3 text-right">แสดง {filtered.length} / {users.length} รายการ</p>
      </main>

      {/* Modal: Add / Edit */}
      {(modal === 'add' || modal === 'edit') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-[#121524] border border-white/[0.08] rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/[0.06]">
              <h2 className="text-base font-semibold text-white">
                {modal === 'add' ? 'เพิ่มผู้ใช้ใหม่' : 'แก้ไขผู้ใช้'}
              </h2>
              <button onClick={() => setModal(null)} className="text-slate-500 hover:text-white transition">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              {formError && (
                <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 px-4 py-3 rounded-xl">{formError}</div>
              )}
              {[
                { label: 'ชื่อ-นามสกุล', key: 'name', type: 'text', placeholder: 'สมชาย ใจดี' },
                { label: 'อีเมล', key: 'email', type: 'email', placeholder: 'somchai@example.com' },
                { label: modal === 'edit' ? 'รหัสผ่านใหม่ (เว้นว่างถ้าไม่เปลี่ยน)' : 'รหัสผ่าน', key: 'password', type: 'password', placeholder: '••••••••' },
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-sm text-slate-300 mb-1.5">{f.label}</label>
                  <input
                    type={f.type}
                    placeholder={f.placeholder}
                    value={form[f.key as keyof typeof form]}
                    onChange={(e) => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                    className="w-full bg-[#080a10] border border-white/[0.08] text-white placeholder-slate-600 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
                  />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-300 mb-1.5">บทบาท</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm(prev => ({ ...prev, role: e.target.value as 'admin' | 'user' }))}
                    className="w-full bg-[#080a10] border border-white/[0.08] text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-1.5">สถานะ</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm(prev => ({ ...prev, status: e.target.value as 'active' | 'inactive' }))}
                    className="w-full bg-[#080a10] border border-white/[0.08] text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cyan-500 transition"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3 px-6 pb-6">
              <button
                onClick={() => setModal(null)}
                className="flex-1 bg-white/[0.05] hover:bg-white/[0.08] text-slate-300 text-sm font-medium py-2.5 rounded-xl transition"
              >
                ยกเลิก
              </button>
              <button
                onClick={modal === 'add' ? handleSubmitAdd : handleSubmitEdit}
                disabled={formLoading}
                className="flex-1 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2"
              >
                {formLoading ? (
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : null}
                {modal === 'add' ? 'เพิ่มผู้ใช้' : 'บันทึก'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Delete */}
      {modal === 'delete' && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-[#121524] border border-white/[0.08] rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">ยืนยันการลบ</h3>
            <p className="text-slate-400 text-sm mb-6">
              คุณต้องการลบ <span className="text-white font-medium">{selectedUser.name}</span> ออกจากระบบ?<br />
              การดำเนินการนี้ไม่สามารถย้อนกลับได้
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setModal(null)}
                className="flex-1 bg-white/[0.05] hover:bg-white/[0.08] text-slate-300 text-sm font-medium py-2.5 rounded-xl transition"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleDelete}
                disabled={formLoading}
                className="flex-1 bg-red-600 hover:bg-red-500 disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2"
              >
                {formLoading ? <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg> : null}
                ลบผู้ใช้
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Permissions */}
      {modal === 'permissions' && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-[#121524] border border-white/[0.08] rounded-2xl w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/[0.06]">
              <h2 className="text-base font-semibold text-white">กำหนดสิทธิ์เข้าใช้งานตามเมนู</h2>
              <button onClick={() => setModal(null)} className="text-slate-500 hover:text-white transition">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div className="text-sm text-slate-400 mb-2">
                ผู้ใช้: <span className="text-white font-semibold">{selectedUser.name}</span> ({selectedUser.email})
              </div>

              {formError && (
                <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 px-4 py-3 rounded-xl">{formError}</div>
              )}

              <div className="space-y-3">
                {[
                  { id: 'home', label: '🏠 หน้าแรก (Home)', desc: 'เข้าใช้หน้าเว็บหลักและหน้า Landing Page' },
                  { id: 'admin', label: '🧑‍💼 จัดการผู้ใช้งาน (Admin Panel)', desc: 'เข้าใช้งานระบบจัดการ เพิ่ม ลบ แก้ไข ข้อมูลผู้ใช้อื่น' },
                  { id: 'reports', label: '📈 รายงาน (Reports)', desc: 'เข้าดูหน้าสถิติและรายงานสรุป' },
                  { id: 'files', label: '📁 จัดการไฟล์ (Files)', desc: 'นำเข้าและจัดการไฟล์ในระบบ' },
                  { id: 'settings', label: '⚙️ ตั้งค่าระบบ (Settings)', desc: 'เข้าใช้งานหน้าตั้งค่าข้อมูลส่วนตัวและความปลอดภัย' },
                ].map((menu) => (
                  <label key={menu.id} className="flex items-start gap-3 p-3 bg-[#080a10] border border-white/[0.05] rounded-xl hover:border-cyan-500/40 cursor-pointer transition">
                    <input
                      type="checkbox"
                      checked={permissionForm.includes(menu.id)}
                      onChange={() => togglePermission(menu.id)}
                      className="mt-0.5 rounded text-cyan-600 focus:ring-cyan-500 bg-slate-900 border-white/[0.1] w-4 h-4"
                    />
                    <div>
                      <div className="text-sm font-semibold text-white">{menu.label}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{menu.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-3 px-6 pb-6">
              <button
                onClick={() => setModal(null)}
                className="flex-1 bg-white/[0.05] hover:bg-white/[0.08] text-slate-300 text-sm font-medium py-2.5 rounded-xl transition"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleSavePermissions}
                disabled={formLoading}
                className="flex-1 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2"
              >
                {formLoading ? <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg> : null}
                บันทึกสิทธิ์
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}