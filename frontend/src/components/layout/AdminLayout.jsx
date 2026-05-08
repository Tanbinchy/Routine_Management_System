import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, BookOpen, DoorOpen, GraduationCap,
  Settings, Calendar, LogOut, Zap
} from 'lucide-react';

const navItems = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/teachers',    icon: Users,            label: 'Teachers' },
  { to: '/courses',     icon: BookOpen,         label: 'Courses' },
  { to: '/rooms',       icon: DoorOpen,         label: 'Rooms' },
  { to: '/batches',     icon: GraduationCap,    label: 'Batches' },
  { to: '/constraints', icon: Settings,         label: 'Constraints' },
  { to: '/schedules',   icon: Calendar,         label: 'Schedules' },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#f0f4e8' }}>

      {/* ── Sidebar ───────────────────────────────────── */}
      <aside className="w-56 flex-shrink-0 flex flex-col" style={{
        background: 'linear-gradient(180deg, #1e2d56 0%, #28396C 100%)',
        boxShadow: '4px 0 24px rgba(40,57,108,0.18)'
      }}>
        {/* Logo */}
        <div className="px-5 pt-6 pb-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.10)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: '#B5E18B', boxShadow: '0 4px 12px rgba(181,225,139,0.40)' }}>
              <Zap size={17} color="#1e2d56" strokeWidth={2.5} />
            </div>
            <div>
              <div style={{ color: '#F0FFC2', fontWeight: 700, fontSize: '14px', letterSpacing: '-0.3px', fontFamily: 'Sora, sans-serif' }}>
                UniRoutine
              </div>
              <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px' }}>Admin Panel</div>
            </div>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => isActive
                ? 'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all'
                : 'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all'
              }
              style={({ isActive }) => isActive
                ? { background: '#B5E18B', color: '#1e2d56' }
                : { color: 'rgba(255,255,255,0.60)' }
              }
              onMouseEnter={(e) => {
                if (!e.currentTarget.getAttribute('aria-current')) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
                  e.currentTarget.style.color = '#fff';
                }
              }}
              onMouseLeave={(e) => {
                if (!e.currentTarget.getAttribute('aria-current')) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'rgba(255,255,255,0.60)';
                }
              }}
            >
              <Icon size={15} strokeWidth={2} className="flex-shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Admin footer */}
        <div className="px-3 py-4" style={{ borderTop: '1px solid rgba(255,255,255,0.10)' }}>
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
              style={{ background: 'rgba(181,225,139,0.20)', color: '#B5E18B' }}>
              {admin?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div style={{ color: 'rgba(255,255,255,0.90)', fontSize: '12px', fontWeight: 600 }} className="truncate">{admin?.name}</div>
              <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '10px' }} className="truncate">{admin?.email}</div>
            </div>
          </div>
          <button onClick={() => { logout(); navigate('/login'); }}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-sm transition-all"
            style={{ color: 'rgba(255,255,255,0.40)' }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(239,68,68,0.15)'; e.currentTarget.style.color = '#fca5a5'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'rgba(255,255,255,0.40)'; }}
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ── Main content ──────────────────────────────── */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
