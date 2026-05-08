import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import {
  Users, BookOpen, DoorOpen, GraduationCap, Calendar, Settings,
  ArrowRight, Zap, AlertTriangle, CheckCircle, TrendingUp, Dna
} from 'lucide-react';

const statConfig = [
  { key:'teachers',    label:'Teachers',    icon:Users,         bg:'#dbeafe', ic:'#2563eb', to:'/teachers',    desc:'Faculty members' },
  { key:'courses',     label:'Courses',     icon:BookOpen,      bg:'#ede9fe', ic:'#7c3aed', to:'/courses',     desc:'Subjects & labs' },
  { key:'rooms',       label:'Rooms',       icon:DoorOpen,      bg:'#dcfce7', ic:'#16a34a', to:'/rooms',       desc:'Classrooms & labs' },
  { key:'batches',     label:'Batches',     icon:GraduationCap, bg:'#ffedd5', ic:'#ea580c', to:'/batches',     desc:'Student groups' },
  { key:'constraints', label:'Constraints', icon:Settings,      bg:'#EAE6BC', ic:'#28396C', to:'/constraints', desc:'Scheduling rules' },
  { key:'schedules',   label:'Schedules',   icon:Calendar,      bg:'#e0e7ff', ic:'#4f46e5', to:'/schedules',   desc:'Generated timetables' },
];

const steps = [
  { n:1, label:'Add Teachers',       desc:'Faculty with departments & availability',   to:'/teachers',    key:'teachers' },
  { n:2, label:'Add Courses',        desc:'Credit hours & sessions per week',          to:'/courses',     key:'courses' },
  { n:3, label:'Add Rooms',          desc:'Classrooms & labs with capacity',           to:'/rooms',       key:'rooms' },
  { n:4, label:'Create Batches',     desc:'Assign courses + teachers per batch',       to:'/batches',     key:'batches' },
  { n:5, label:'Review Constraints', desc:'Hard & soft scheduling rules',              to:'/constraints', key:'constraints' },
  { n:6, label:'Generate Schedule',  desc:'Run the Genetic Algorithm optimizer',       to:'/schedules',   key:'schedules' },
];

export default function DashboardPage() {
  const [stats, setStats] = useState({});
  const [activeSchedule, setActiveSchedule] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [t,c,r,b,cn,s] = await Promise.all([
          api.get('/teachers'), api.get('/courses'), api.get('/rooms'),
          api.get('/batches'), api.get('/constraints'), api.get('/schedules'),
        ]);
        setStats({ teachers:t.data.total, courses:c.data.total, rooms:r.data.total,
          batches:b.data.total, constraints:cn.data.total, schedules:s.data.count });
        setActiveSchedule(s.data.data.find(x => x.status==='published') || null);
      } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const doneMap = { teachers: stats.teachers>0, courses: stats.courses>0, rooms: stats.rooms>0,
    batches: stats.batches>0, constraints: stats.constraints>0, schedules: !!activeSchedule };
  const doneCount = Object.values(doneMap).filter(Boolean).length;
  const progress = Math.round((doneCount / steps.length) * 100);

  return (
    <div className="space-y-8 animate-fade-in">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'26px', color:'#28396C', letterSpacing:'-0.5px' }}>
            Dashboard
          </h1>
          <p style={{ color:'#28396C', opacity:0.50, fontSize:'14px', marginTop:'4px' }}>
            University Routine Management System
          </p>
        </div>
        <Link to="/schedules" className="btn-primary">
          <Zap size={14} /> Generate Schedule
        </Link>
      </div>

      {/* Active schedule banner */}
      {!loading && (
        <div className="rounded-2xl px-5 py-4 flex items-center gap-4 border-2" style={
          activeSchedule
            ? { background:'#dcfce7', borderColor:'#86efac' }
            : { background:'#fef9c3', borderColor:'#fde047' }
        }>
          {activeSchedule
            ? <CheckCircle size={20} color="#16a34a" className="flex-shrink-0" />
            : <AlertTriangle size={20} color="#ca8a04" className="flex-shrink-0" />}
          <div className="flex-1">
            {activeSchedule ? (
              <>
                <p style={{ fontSize:'14px', fontWeight:700, color:'#166534' }}>Active: {activeSchedule.name}</p>
                <p style={{ fontSize:'12px', color:'#15803d', opacity:0.70, marginTop:'2px' }}>
                  {activeSchedule.academicYear} · {activeSchedule.semester} · Fitness {activeSchedule.fitnessScore?.toFixed(0)}
                </p>
              </>
            ) : (
              <>
                <p style={{ fontSize:'14px', fontWeight:700, color:'#854d0e' }}>No schedule published yet</p>
                <p style={{ fontSize:'12px', color:'#92400e', opacity:0.70, marginTop:'2px' }}>
                  Complete the setup steps below then generate a timetable
                </p>
              </>
            )}
          </div>
          {activeSchedule && (
            <Link to={`/schedules/${activeSchedule._id}`} className="btn-secondary text-xs py-1.5">
              View <ArrowRight size={12} />
            </Link>
          )}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statConfig.map(({ key, label, icon:Icon, bg, ic, to, desc }) => (
          <Link key={key} to={to} className="card-hover group">
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: bg }}>
                <Icon size={19} color={ic} strokeWidth={2} />
              </div>
              <ArrowRight size={14} className="text-[#28396C]/20 group-hover:text-[#28396C]/50 group-hover:translate-x-0.5 transition-all" />
            </div>
            <div style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'32px', color:'#28396C', lineHeight:1 }}>
              {loading ? '—' : (stats[key] ?? 0)}
            </div>
            <div style={{ fontWeight:600, fontSize:'14px', color:'#28396C', marginTop:'6px' }}>{label}</div>
            <div style={{ fontSize:'12px', color:'#28396C', opacity:0.40, marginTop:'2px' }}>{desc}</div>
          </Link>
        ))}
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Checklist */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-2">
            <h3 style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'15px', color:'#28396C' }}>
              Setup Checklist
            </h3>
            <span style={{ fontSize:'12px', color:'#28396C', opacity:0.45 }}>{doneCount}/{steps.length} done</span>
          </div>

          {/* Progress bar */}
          <div className="w-full rounded-full h-2 mb-5" style={{ background:'#EAE6BC' }}>
            <div className="h-2 rounded-full transition-all duration-700"
              style={{ width:`${progress}%`, background:'linear-gradient(90deg, #B5E18B, #6ee7b7)' }} />
          </div>

          <div className="space-y-1.5">
            {steps.map(({ n, label, desc, to, key }) => {
              const done = doneMap[key];
              return (
                <Link key={n} to={to}
                  className="flex items-center gap-4 p-3 rounded-xl transition-colors group"
                  style={{ background: 'transparent' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#B5E18B18'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={done
                      ? { background:'#B5E18B', color:'#166534' }
                      : { background:'#EAE6BC', color:'#28396C80' }}>
                    {done ? '✓' : n}
                  </div>
                  <div className="flex-1">
                    <p style={{
                      fontSize:'13px', fontWeight:600,
                      color: done ? '#28396C60' : '#28396C',
                      textDecoration: done ? 'line-through' : 'none'
                    }}>{label}</p>
                    <p style={{ fontSize:'11px', color:'#28396C', opacity:0.40 }}>{desc}</p>
                  </div>
                  <ArrowRight size={13} className="text-[#28396C]/20 group-hover:text-[#28396C]/50 flex-shrink-0 transition-colors" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* GA info panel */}
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background:'#e0e7ff' }}>
                <Dna size={15} color="#4f46e5" />
              </div>
              <h3 style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'14px', color:'#28396C' }}>
                GA Engine
              </h3>
            </div>
            <div className="space-y-3">
              {[
                ['Algorithm',    'Genetic'],
                ['Selection',    'Tournament'],
                ['Crossover',    'Single-point'],
                ['Mutation Rate','5%'],
                ['Elitism',      'Top 5 kept'],
                ['Default Pop.', '50 chromosomes'],
                ['Default Gens.','100 generations'],
              ].map(([k,v]) => (
                <div key={k} className="flex items-center justify-between">
                  <span style={{ fontSize:'12px', color:'#28396C', opacity:0.55 }}>{k}</span>
                  <span style={{ fontSize:'11px', fontWeight:700, fontFamily:'JetBrains Mono, monospace',
                    background:'#EAE6BC', color:'#28396C', padding:'2px 8px', borderRadius:'6px' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ background:'linear-gradient(135deg, #28396C 0%, #1e2d56 100%)', border:'none' }}>
            <Zap size={20} color="#B5E18B" className="mb-3" />
            <p style={{ color:'#F0FFC2', fontWeight:700, fontSize:'14px', fontFamily:'Sora,sans-serif' }}>
              Ready to generate?
            </p>
            <p style={{ color:'rgba(255,255,255,0.50)', fontSize:'12px', marginTop:'4px', marginBottom:'16px' }}>
              Complete all 5 setup steps, then run the algorithm.
            </p>
            <Link to="/schedules"
              style={{ display:'inline-flex', alignItems:'center', gap:'6px', background:'#B5E18B',
                color:'#1e2d56', fontWeight:700, fontSize:'13px', padding:'8px 16px',
                borderRadius:'10px', textDecoration:'none' }}>
              <Zap size={13} /> Go to Schedules
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
