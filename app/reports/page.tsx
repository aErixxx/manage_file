import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import Navbar from '@/components/Navbar';

export default async function ReportsPage() {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  if (!session.permissions.includes('reports')) {
    redirect('/');
  }

  return (
    <div className="flex min-h-screen bg-[#05070c] text-white">
      <Navbar session={session} />
      <div className="flex-1 overflow-x-hidden">
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">รายงานวิเคราะห์ข้อมูล</h1>
            <p className="text-slate-400 text-sm mt-1">แดชบอร์ดสรุปสถิติและข้อมูลภาพรวมในระบบ</p>
          </div>

          {/* Widgets grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-[#121524] border border-white/[0.07] p-6 rounded-2xl">
              <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">ยอดการลงชื่อเข้าใช้งาน</div>
              <div className="text-3xl font-black text-cyan-400">1,248 ครั้ง</div>
              <div className="text-slate-600 text-xs mt-1">+12.3% เทียบกับสัปดาห์ก่อน</div>
            </div>
            <div className="bg-[#121524] border border-white/[0.07] p-6 rounded-2xl">
              <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">ผู้ใช้งานในระบบทั้งหมด</div>
              <div className="text-3xl font-black text-sky-400">342 บัญชี</div>
              <div className="text-slate-600 text-xs mt-1">อัตราการเติบโต +4.8% ต่อเดือน</div>
            </div>
            <div className="bg-[#121524] border border-white/[0.07] p-6 rounded-2xl">
              <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">เวลาเปิดเซสชันเฉลี่ย</div>
              <div className="text-3xl font-black text-teal-400">22.4 นาที</div>
              <div className="text-slate-600 text-xs mt-1">เวลาใช้งานระบบของผู้ใช้ทั่วไป</div>
            </div>
          </div>

          {/* Graph Mockup */}
          <div className="bg-[#121524] border border-white/[0.07] p-6 rounded-2xl">
            <h3 className="text-base font-semibold text-white mb-4">สถิติผู้ใช้งานรายเดือน</h3>
            <div className="h-64 flex items-end justify-between gap-2 pt-6 border-b border-white/[0.06] pb-1">
              {[60, 80, 45, 90, 75, 120, 85, 110, 130, 95, 140, 160].map((val, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                  <div 
                    className="w-full bg-gradient-to-t from-cyan-600 to-cyan-400 rounded-t-lg group-hover:from-cyan-500 group-hover:to-cyan-300 transition-all duration-300 shadow-lg shadow-cyan-500/10"
                    style={{ height: `${(val / 180) * 100}%` }}
                  />
                  <span className="text-[10px] text-slate-500">{['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'][idx]}</span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
