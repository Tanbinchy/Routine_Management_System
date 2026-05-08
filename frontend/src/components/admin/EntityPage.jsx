import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import DataTable from '../common/DataTable';
import Modal from '../common/Modal';
import useCRUD from '../../hooks/useCRUD';
import toast from 'react-hot-toast';

export default function EntityPage({ endpoint, title, columns, formFields, defaultValues, searchKey='name' }) {
  const { data, loading, create, update, remove } = useCRUD(endpoint);
  const [modalOpen,     setModalOpen]     = useState(false);
  const [editItem,      setEditItem]      = useState(null);
  const [form,          setForm]          = useState(defaultValues);
  const [saving,        setSaving]        = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const openAdd  = () => { setEditItem(null); setForm(defaultValues); setModalOpen(true); };
  const openEdit = item => {
    setEditItem(item);
    const vals = {};
    formFields.forEach(f => { vals[f.name] = item[f.name] ?? f.default ?? ''; });
    setForm(vals);
    setModalOpen(true);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editItem) await update(editItem._id, form);
      else          await create(form);
      setModalOpen(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async id => {
    try { await remove(id); setDeleteConfirm(null); }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  const allColumns = [
    ...columns,
    {
      key:'actions', label:'',
      render: row => (
        <div style={{ display:'flex', gap:'4px' }}>
          <button onClick={() => openEdit(row)}
            style={{ padding:'6px', borderRadius:'8px', border:'none', background:'transparent', cursor:'pointer', color:'#28396C60' }}
            onMouseEnter={e => { e.currentTarget.style.background='#28396C0D'; e.currentTarget.style.color='#28396C'; }}
            onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#28396C60'; }}
            title="Edit">
            <Pencil size={13} />
          </button>
          <button onClick={() => setDeleteConfirm(row)}
            style={{ padding:'6px', borderRadius:'8px', border:'none', background:'transparent', cursor:'pointer', color:'#28396C60' }}
            onMouseEnter={e => { e.currentTarget.style.background='#fee2e2'; e.currentTarget.style.color='#dc2626'; }}
            onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#28396C60'; }}
            title="Delete">
            <Trash2 size={13} />
          </button>
        </div>
      ),
    },
  ];

  const singular = title.replace(/s$/, '');

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'26px', color:'#28396C', letterSpacing:'-0.5px' }}>
          {title}
        </h1>
        <p style={{ color:'#28396C', opacity:0.45, fontSize:'14px', marginTop:'4px' }}>
          Manage {title.toLowerCase()} records
        </p>
      </div>

      <DataTable title={title} columns={allColumns} data={data} loading={loading}
        onAdd={openAdd} addLabel={`Add ${singular}`} searchKey={searchKey} />

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}
        title={editItem ? `Edit ${singular}` : `Add ${singular}`}>
        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
          {formFields.map(field => (
            <div key={field.name}>
              <label style={{ display:'block', fontSize:'11px', fontWeight:700, color:'#28396C', opacity:0.50,
                textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'6px' }}>
                {field.label}{field.required && <span style={{ color:'#ef4444', marginLeft:'4px' }}>*</span>}
              </label>
              {field.type === 'select' ? (
                <select className="input-field" value={form[field.name] ?? ''}
                  onChange={e => setForm({ ...form, [field.name]: e.target.value })}
                  required={field.required}>
                  <option value="">Select {field.label}</option>
                  {field.options.map(opt => (
                    <option key={opt.value ?? opt} value={opt.value ?? opt}>{opt.label ?? opt}</option>
                  ))}
                </select>
              ) : field.type === 'textarea' ? (
                <textarea className="input-field" rows={3} style={{ resize:'none' }}
                  placeholder={field.placeholder} value={form[field.name] ?? ''}
                  onChange={e => setForm({ ...form, [field.name]: e.target.value })}
                  required={field.required} />
              ) : (
                <input type={field.type || 'text'} className="input-field"
                  placeholder={field.placeholder} value={form[field.name] ?? ''}
                  onChange={e => setForm({ ...form, [field.name]:
                    field.type==='number' ? Number(e.target.value) : e.target.value })}
                  required={field.required} min={field.min} max={field.max} />
              )}
            </div>
          ))}
          <div style={{ display:'flex', gap:'12px', paddingTop:'8px' }}>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">
              {saving ? 'Saving…' : editItem ? 'Save Changes' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Confirm Delete" size="sm">
        <p style={{ color:'#28396C', opacity:0.70, fontSize:'14px', marginBottom:'20px' }}>
          Are you sure you want to delete{' '}
          <strong style={{ color:'#28396C', opacity:1 }}>{deleteConfirm?.name}</strong>?
          This cannot be undone.
        </p>
        <div style={{ display:'flex', gap:'12px' }}>
          <button onClick={() => setDeleteConfirm(null)} className="btn-ghost flex-1 justify-center">Cancel</button>
          <button onClick={() => handleDelete(deleteConfirm._id)} className="btn-danger flex-1 justify-center">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
