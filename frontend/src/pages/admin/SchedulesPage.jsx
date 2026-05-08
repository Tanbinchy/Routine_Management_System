import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap, Eye, Trash2, CheckCircle, Loader,
  AlertTriangle, Clock, BarChart2, Calendar
} from 'lucide-react';
import useCRUD from '../../hooks/useCRUD';
import Modal from '../../components/common/Modal';
import api from '../../api/axios';
import toast from 'react-hot-toast';

const StatusChip = ({ status }) => {
  const map = {
    draft:      { bg:'#e0e7ff', color:'#3730a3', label:'Draft' },
    published:  { bg:'#dcfce7', color:'#166534', label:'Published' },
    archived:   { bg:'#f3f4f6', color:'#6b7280', label:'Archived' },
    generating: { bg:'#fef9c3', color:'#854d0e', label:'Generating…' },
  };
  const s = map[status] || map.draft;
  return (
    <span style={{ background:s.bg, color:s.color, fontSize:'11px', fontWeight:700,
      padding:'3px 10px', borderRadius:'8px', display:'inline-flex', alignItems:'center' }}>
      {s.label}
    </span>
  );
};

export default function SchedulesPage() {
  const { data, loading, remove, refetch } = useCRUD('/schedules');
  const [genModal,     setGenModal]     = useState(false);
  const [generating,   setGenerating]   = useState(false);
  const [deleteConfirm,setDeleteConfirm]= useState(null);
  const [genForm, setGenForm] = useState({
    name:'', academicYear:`${new Date().getFullYear()}-${new Date().getFullYear()+1}`,
    semester:'Fall', populationSize:50, generations:100,
  });

  const handleGenerate = async e => {
    e.preventDefault();
    try {
      setGenerating(true);
      toast.loading('Running Genetic Algorithm… 10–30s', { id:'ga' });
      const { data: res } = await api.post('/schedules/generate', {
        name: genForm.name, academicYear: genForm.academicYear, semester: genForm.semester,
        options: { populationSize: Number(genForm.populationSize), generations: Number(genForm.generations) },
      });
      toast.dismiss('ga');
      toast.success(res.message || 'Schedule generated!');
      setGenModal(false);
      refetch();
    } catch (err) {
      toast.dismiss('ga');
      toast.error(err.response?.data?.message || 'Generation failed');
    } finally { setGenerating(false); }
  };

  const handlePublish = async id => {
    try { await api.put(`/schedules/${id}/publish`); toast.success('Schedule published!'); refetch(); }
    catch (err) { toast.error(err.response?.data?.message || 'Publish failed'); }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'26px', color:'#28396C', letterSpacing:'-0.5px' }}>
            Schedules
          </h1>
          <p style={{ color:'#28396C', opacity:0.45, fontSize:'14px', marginTop:'4px' }}>
            Generate timetables using the Genetic Algorithm
          </p>
        </div>
        <button onClick={() => setGenModal(true)} className="btn-primary">
          <Zap size={14} /> Generate Schedule
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div style={{ padding:'64px 0', textAlign:'center', color:'#28396C60' }}>
            <Loader size={22} style={{ margin:'0 auto 8px', animation:'spin 0.8s linear infinite' }} />
            Loading…
          </div>
        ) : data.length === 0 ? (
          <div style={{ padding:'80px 0', textAlign:'center' }}>
            <div style={{ width:'56px', height:'56px', background:'#EAE6BC', borderRadius:'16px',
              display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
              <Calendar size={24} color="#28396C60" />
            </div>
            <p style={{ fontWeight:600, color:'#28396C', opacity:0.60 }}>No schedules yet</p>
            <p style={{ fontSize:'13px', color:'#28396C', opacity:0.35, marginTop:'6px' }}>
              Click "Generate Schedule" to create your first timetable
            </p>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
            {data.map(s => (
              <div key={s._id}
                style={{ display:'flex', alignItems:'center', gap:'16px', padding:'16px',
                  borderRadius:'14px', border:'2px solid #EAE6BC', background:'#fafaf5',
                  transition:'all 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor='#B5E18B'; e.currentTarget.style.background='#f5fbee'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor='#EAE6BC'; e.currentTarget.style.background='#fafaf5'; }}
              >
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'8px', flexWrap:'wrap' }}>
                    <span style={{ fontWeight:700, fontSize:'14px', color:'#28396C' }}>{s.name}</span>
                    <StatusChip status={s.status} />
                    {s.hardViolations === 0 && s.status !== 'generating' && (
                      <span style={{ display:'inline-flex', alignItems:'center', gap:'4px', fontSize:'11px',
                        fontWeight:700, color:'#166534', background:'#dcfce7', padding:'3px 8px', borderRadius:'8px' }}>
                        <CheckCircle size={10} /> Clean
                      </span>
                    )}
                    {s.hardViolations > 0 && (
                      <span style={{ display:'inline-flex', alignItems:'center', gap:'4px', fontSize:'11px',
                        fontWeight:700, color:'#991b1b', background:'#fee2e2', padding:'3px 8px', borderRadius:'8px' }}>
                        <AlertTriangle size={10} /> {s.hardViolations} violations
                      </span>
                    )}
                  </div>
                  <div style={{ display:'flex', gap:'16px', marginTop:'6px', fontSize:'12px', color:'#28396C', opacity:0.50 }}>
                    <span>{s.academicYear} · {s.semester}</span>
                    <span>v{s.version}</span>
                    {s.fitnessScore != null && (
                      <span style={{ display:'inline-flex', alignItems:'center', gap:'3px' }}>
                        <BarChart2 size={11} /> Score: {s.fitnessScore.toFixed(0)}
                      </span>
                    )}
                    <span style={{ display:'inline-flex', alignItems:'center', gap:'3px' }}>
                      <Clock size={11} /> {new Date(s.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div style={{ display:'flex', gap:'8px', flexShrink:0 }}>
                  {s.status === 'draft' && s.hardViolations === 0 && (
                    <button onClick={() => handlePublish(s._id)}
                      style={{ display:'inline-flex', alignItems:'center', gap:'6px', fontSize:'12px',
                        fontWeight:700, color:'#166534', background:'#dcfce7', border:'2px solid #86efac',
                        padding:'6px 14px', borderRadius:'10px', cursor:'pointer', transition:'all 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background='#bbf7d0'}
                      onMouseLeave={e => e.currentTarget.style.background='#dcfce7'}>
                      <CheckCircle size={12} /> Publish
                    </button>
                  )}
                  <Link to={`/schedules/${s._id}`} className="btn-outline py-1.5 text-xs">
                    <Eye size={13} /> View
                  </Link>
                  {s.status !== 'published' && (
                    <button onClick={() => setDeleteConfirm(s)}
                      style={{ padding:'6px 8px', borderRadius:'10px', border:'2px solid transparent',
                        background:'transparent', cursor:'pointer', color:'#28396C40', transition:'all 0.15s' }}
                      onMouseEnter={e => { e.currentTarget.style.background='#fee2e2'; e.currentTarget.style.color='#dc2626'; e.currentTarget.style.borderColor='#fca5a5'; }}
                      onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#28396C40'; e.currentTarget.style.borderColor='transparent'; }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Generate Modal */}
      <Modal isOpen={genModal} onClose={() => !generating && setGenModal(false)} title="Generate New Schedule">
        <form onSubmit={handleGenerate} style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
          <div>
            <label className="label">Schedule Name <span style={{color:'#ef4444'}}>*</span></label>
            <input className="input-field" placeholder="Fall 2024–25 Timetable"
              value={genForm.name} onChange={e => setGenForm({...genForm, name:e.target.value})} required />
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
            <div>
              <label className="label">Academic Year</label>
              <input className="input-field" value={genForm.academicYear}
                onChange={e => setGenForm({...genForm, academicYear:e.target.value})} />
            </div>
            <div>
              <label className="label">Semester</label>
              <select className="input-field" value={genForm.semester}
                onChange={e => setGenForm({...genForm, semester:e.target.value})}>
                {['Spring','Summer','Fall','Winter'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div style={{ background:'#f8f9ff', border:'2px solid #e0e7ff', borderRadius:'14px', padding:'16px' }}>
            <p style={{ fontSize:'11px', fontWeight:700, color:'#4f46e5', textTransform:'uppercase',
              letterSpacing:'0.08em', marginBottom:'12px' }}>🧬 Genetic Algorithm Parameters</p>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
              <div>
                <label className="label">Population Size</label>
                <input type="number" className="input-field" min={10} max={200} value={genForm.populationSize}
                  onChange={e => setGenForm({...genForm, populationSize:e.target.value})} />
                <p style={{ fontSize:'11px', color:'#28396C60', marginTop:'4px' }}>Higher = better, slower</p>
              </div>
              <div>
                <label className="label">Generations</label>
                <input type="number" className="input-field" min={10} max={500} value={genForm.generations}
                  onChange={e => setGenForm({...genForm, generations:e.target.value})} />
                <p style={{ fontSize:'11px', color:'#28396C60', marginTop:'4px' }}>More = deeper search</p>
              </div>
            </div>
          </div>

          <div style={{ display:'flex', gap:'12px', paddingTop:'4px' }}>
            <button type="button" onClick={() => setGenModal(false)} disabled={generating}
              className="btn-ghost flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={generating} className="btn-primary flex-1 justify-center">
              {generating ? <Loader size={14} style={{ animation:'spin 0.8s linear infinite' }} /> : <Zap size={14} />}
              {generating ? 'Running Algorithm…' : 'Run Algorithm'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Schedule" size="sm">
        <p style={{ color:'#28396C', opacity:0.70, fontSize:'14px', marginBottom:'20px' }}>
          Delete <strong style={{ color:'#28396C' }}>{deleteConfirm?.name}</strong>? This cannot be undone.
        </p>
        <div style={{ display:'flex', gap:'12px' }}>
          <button onClick={() => setDeleteConfirm(null)} className="btn-ghost flex-1 justify-center">Cancel</button>
          <button onClick={async () => { await remove(deleteConfirm._id); setDeleteConfirm(null); }}
            className="btn-danger flex-1 justify-center">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
