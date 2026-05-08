import { useState, useEffect } from 'react';
import { Pencil, Trash2, Plus, X, Loader } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import useCRUD from '../../hooks/useCRUD';
import api from '../../api/axios';
import toast from 'react-hot-toast';

export default function BatchesPage() {
  const { data, loading, create, update, remove } = useCRUD('/batches');
  const [teachers, setTeachers] = useState([]);
  const [courses,  setCourses]  = useState([]);
  const [modalOpen, setModalOpen]   = useState(false);
  const [editItem,  setEditItem]    = useState(null);
  const [saving,    setSaving]      = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const emptyForm = { name:'', code:'', department:'', semester:1, year: new Date().getFullYear(), studentCount:40, enrolledCourses:[] };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    Promise.all([api.get('/teachers'), api.get('/courses')])
      .then(([t, c]) => { setTeachers(t.data.data); setCourses(c.data.data); })
      .catch(console.error);
  }, []);

  const openAdd  = () => { setEditItem(null); setForm(emptyForm); setModalOpen(true); };
  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.name, code: item.code, department: item.department,
      semester: item.semester, year: item.year, studentCount: item.studentCount,
      enrolledCourses: (item.enrolledCourses||[]).map((ec)=>({ course: ec.course?._id||ec.course, teacher: ec.teacher?._id||ec.teacher })),
    });
    setModalOpen(true);
  };

  const addEnrollment    = () => setForm((f) => ({ ...f, enrolledCourses:[...f.enrolledCourses,{course:'',teacher:''}] }));
  const removeEnrollment = (i) => setForm((f) => ({ ...f, enrolledCourses: f.enrolledCourses.filter((_,j)=>j!==i) }));
  const updateEnrollment = (i, field, value) => setForm((f) => {
    const ec=[...f.enrolledCourses]; ec[i]={...ec[i],[field]:value}; return {...f,enrolledCourses:ec};
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.enrolledCourses.some((ec)=>!ec.course||!ec.teacher)) { toast.error('Fill all course-teacher pairs'); return; }
    try {
      setSaving(true);
      if (editItem) await update(editItem._id, form); else await create(form);
      setModalOpen(false);
    } catch (err) { toast.error(err.response?.data?.message||'Failed'); }
    finally { setSaving(false); }
  };

  const columns = [
    { key:'code',  label:'Code', render:(r)=><code className="text-brand-navy font-mono text-xs bg-brand-sand/50 px-1.5 py-0.5 rounded">{r.code}</code> },
    { key:'name',  label:'Batch Name' },
    { key:'department', label:'Dept' },
    { key:'semester',   label:'Sem' },
    { key:'studentCount', label:'Students', render:(r)=><span className="flex items-center gap-1">{r.studentCount}</span> },
    { key:'enrolledCourses', label:'Courses', render:(r)=><span className="badge badge-draft">{r.enrolledCourses?.length||0} courses</span> },
    { key:'actions', label:'', render:(r)=>(
      <div className="flex gap-1">
        <button onClick={()=>openEdit(r)} className="p-1.5 rounded-lg hover:bg-brand-navy/5 text-brand-navy/40 hover:text-brand-navy transition-all"><Pencil size={13}/></button>
        <button onClick={()=>setDeleteConfirm(r)} className="p-1.5 rounded-lg hover:bg-red-50 text-brand-navy/40 hover:text-red-500 transition-all"><Trash2 size={13}/></button>
      </div>
    )},
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-brand-navy">Batches</h1>
        <p className="text-brand-navy/50 text-sm mt-1">Student groups with enrolled courses</p>
      </div>
      <DataTable title="Batches" columns={columns} data={data} loading={loading} onAdd={openAdd} addLabel="Add Batch" />

      <Modal isOpen={modalOpen} onClose={()=>setModalOpen(false)} title={editItem?'Edit Batch':'Add Batch'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {[
              { label:'Batch Name', key:'name', placeholder:'CSE 7th Sem A' },
              { label:'Batch Code', key:'code', placeholder:'CSE7A' },
              { label:'Department', key:'department', placeholder:'CSE' },
            ].map(({label,key,placeholder})=>(
              <div key={key} className={key==='department'?'col-span-2 md:col-span-1':''}>
                <label className="label">{label} <span className="text-red-400">*</span></label>
                <input className="input-field" placeholder={placeholder} value={form[key]}
                  onChange={(e)=>setForm({...form,[key]:e.target.value})} required />
              </div>
            ))}
            <div>
              <label className="label">Semester <span className="text-red-400">*</span></label>
              <input type="number" className="input-field" min={1} max={12} value={form.semester}
                onChange={(e)=>setForm({...form,semester:Number(e.target.value)})} required />
            </div>
            <div>
              <label className="label">Academic Year <span className="text-red-400">*</span></label>
              <input type="number" className="input-field" value={form.year}
                onChange={(e)=>setForm({...form,year:Number(e.target.value)})} required />
            </div>
            <div>
              <label className="label">Student Count <span className="text-red-400">*</span></label>
              <input type="number" className="input-field" min={1} max={500} value={form.studentCount}
                onChange={(e)=>setForm({...form,studentCount:Number(e.target.value)})} required />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label mb-0">Courses + Teachers <span className="text-red-400">*</span></label>
              <button type="button" onClick={addEnrollment} className="btn-secondary py-1 px-2.5 text-xs">
                <Plus size={12}/> Add
              </button>
            </div>
            {form.enrolledCourses.length===0 && (
              <p className="text-sm text-brand-navy/30 py-4 text-center border-2 border-dashed border-brand-sand rounded-xl">
                No courses yet — click Add above
              </p>
            )}
            <div className="space-y-2">
              {form.enrolledCourses.map((ec,i)=>(
                <div key={i} className="flex gap-2 items-center">
                  <select className="input-field" value={ec.course} onChange={(e)=>updateEnrollment(i,'course',e.target.value)} required>
                    <option value="">Select Course</option>
                    {courses.map((c)=><option key={c._id} value={c._id}>{c.code} — {c.name}</option>)}
                  </select>
                  <select className="input-field" value={ec.teacher} onChange={(e)=>updateEnrollment(i,'teacher',e.target.value)} required>
                    <option value="">Select Teacher</option>
                    {teachers.map((t)=><option key={t._id} value={t._id}>{t.shortName} — {t.name}</option>)}
                  </select>
                  <button type="button" onClick={()=>removeEnrollment(i)} className="text-brand-navy/30 hover:text-red-400 p-1 flex-shrink-0 transition-colors">
                    <X size={15}/>
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={()=>setModalOpen(false)} className="btn-ghost flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving?<Loader size={13} className="animate-spin"/>:null}
              {saving?'Saving…':editItem?'Save Changes':'Create Batch'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={()=>setDeleteConfirm(null)} title="Delete Batch" size="sm">
        <p className="text-brand-navy/70 text-sm mb-6">Delete <strong className="text-brand-navy">{deleteConfirm?.name}</strong>?</p>
        <div className="flex gap-3">
          <button onClick={()=>setDeleteConfirm(null)} className="btn-ghost flex-1 justify-center">Cancel</button>
          <button onClick={async()=>{ await remove(deleteConfirm._id); setDeleteConfirm(null); }} className="btn-danger flex-1 justify-center">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
