import { getSession } from '@/lib/auth';
import Navbar from '@/components/Navbar';

export default async function Home() {
  const session = await getSession();

  return (
    <div className="flex min-h-screen bg-[#05070c] text-white">
      <Navbar session={session} />

      <div className="flex-1 overflow-x-hidden">

        {/* ===== HERO ===== */}
        <section className="relative min-h-screen flex items-center justify-center py-20 px-6">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-cyan-600/8 rounded-full blur-[120px]" />
            <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-sky-600/6 rounded-full blur-[100px]" />
            <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-teal-600/5 rounded-full blur-[80px]" />
            <div className="absolute inset-0 opacity-[0.025]" style={{
              backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
              backgroundSize: '60px 60px',
            }} />
          </div>

          <div className="relative max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-medium px-4 py-2 rounded-full mb-8">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
              ระบบจัดการ v1.0
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black tracking-tight leading-tight mb-6">
              <span className="text-white">จัดการ</span><br />
              <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-teal-400 bg-clip-text text-transparent">ได้ง่ายกว่าเดิม</span><br />
            </h1>

            <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              แพลตฟอร์มจัดการสมาชิกที่ครบครัน เพิ่ม แก้ไข และควบคุมสิทธิ์ผู้ใช้ได้ในที่เดียว
              ปลอดภัยด้วยระบบ JWT Authentication
            </p>


            <div className="mt-16 flex flex-wrap items-center justify-center gap-8">
              {[
                { value: 'JWT', label: 'Authentication' },
                { value: 'MySQL', label: 'Database' },
                { value: 'CRUD', label: 'User Management' },
                { value: 'Next.js', label: 'Framework' },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <div className="text-xl font-black text-white">{s.value}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>


        <footer className="border-t border-white/[0.05] py-8 px-6 text-center">
          <p className="text-slate-600 text-sm">© 2026 aErixx&apos;s Panel · Built with Next.js &amp; MySQL</p>
        </footer>

      </div>
    </div>
  );
}