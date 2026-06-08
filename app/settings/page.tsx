import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import Navbar from '@/components/Navbar';

export default async function SettingsPage() {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  // Any logged-in user can access their own settings
  return (
    <div className="flex min-h-screen bg-[#05070c] text-white">
      <Navbar session={session} />
      <div className="flex-1 overflow-x-hidden">
        <main className="max-w-4xl mx-auto px-6 py-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">ตั้งค่าระบบ</h1>
            <p className="text-slate-400 text-sm mt-1">จัดการข้อมูลส่วนตัว ความปลอดภัย และรูปแบบการแสดงผล</p>
          </div>

          <div className="space-y-6">
            {/* Account Settings */}
            <div className="bg-[#121524] border border-white/[0.07] p-6 rounded-2xl">
              <h3 className="text-base font-semibold text-white mb-4">ข้อมูลส่วนตัว</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5 uppercase font-semibold">ชื่อ-นามสกุล</label>
                  <input
                    type="text"
                    defaultValue={session.name}
                    className="w-full bg-[#080a10] border border-white/[0.08] text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5 uppercase font-semibold">อีเมลติดต่อ</label>
                  <input
                    type="email"
                    defaultValue={session.email}
                    disabled
                    className="w-full bg-[#080a10]/50 border border-white/[0.08] text-slate-500 rounded-xl px-4 py-2.5 text-sm cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* Notification Settings */}
            <div className="bg-[#121524] border border-white/[0.07] p-6 rounded-2xl">
              <h3 className="text-base font-semibold text-white mb-4">การแจ้งเตือน</h3>
              <div className="space-y-3">
                {[
                  { title: 'การล็อกอินเข้าระบบ', desc: 'ส่งการแจ้งเตือนทุกครั้งที่มีการล็อกอินเข้าใช้งานบัญชีนี้' },
                  { title: 'รายงานความคืบหน้าประจำเดือน', desc: 'รับรายงานสถิติผู้ใช้อัปเดตส่งตรงทางอีเมลทุกสิ้นเดือน' },
                  { title: 'ข่าวสารระบบและความปลอดภัย', desc: 'รับข้อมูลข่าวสารการอัปเดตซอฟต์แวร์และการรักษาความปลอดภัย' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start justify-between py-2 border-b border-white/[0.04] last:border-0 last:pb-0">
                    <div>
                      <h4 className="text-sm font-medium text-white">{item.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                    <div className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked={idx !== 1} className="sr-only peer" id={`notify-${idx}`} />
                      <div className="w-9 h-5 bg-[#080a10] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 peer-checked:after:bg-cyan-400 after:border-slate-400 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500/20 border border-white/[0.08] peer-checked:border-cyan-500/30"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Security */}
            <div className="bg-[#121524] border border-white/[0.07] p-6 rounded-2xl">
              <h3 className="text-base font-semibold text-white mb-4">ความปลอดภัย</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5 uppercase font-semibold">รหัสผ่านปัจจุบัน</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full bg-[#080a10] border border-white/[0.08] text-white placeholder-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5 uppercase font-semibold">รหัสผ่านใหม่</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full bg-[#080a10] border border-white/[0.08] text-white placeholder-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition"
                  />
                </div>
                <div className="pt-2">
                  <button className="bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-lg shadow-cyan-500/20">
                    บันทึกรหัสผ่านใหม่
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
