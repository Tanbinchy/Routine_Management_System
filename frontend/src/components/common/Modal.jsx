import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose(); };
    if (isOpen) { document.addEventListener('keydown', h); document.body.style.overflow = 'hidden'; }
    return () => { document.removeEventListener('keydown', h); document.body.style.overflow = ''; };
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  const maxW = { sm:'420px', md:'520px', lg:'720px', xl:'960px' }[size] || '520px';

  return (
    <div style={{ position:'fixed', inset:0, zIndex:50, display:'flex', alignItems:'center', justifyContent:'center', padding:'16px' }}>
      <div style={{ position:'absolute', inset:0, background:'rgba(40,57,108,0.25)', backdropFilter:'blur(6px)' }}
        onClick={onClose} />
      <div style={{
        position:'relative', width:'100%', maxWidth: maxW, maxHeight:'90vh', overflowY:'auto',
        background:'#fff', borderRadius:'20px', boxShadow:'0 20px 60px rgba(40,57,108,0.20)',
        border:'2px solid #EAE6BC', animation:'slideUp 0.2s ease-out'
      }}>
        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'18px 24px', borderBottom:'1px solid #EAE6BC' }}>
          <h2 style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'16px', color:'#28396C' }}>{title}</h2>
          <button onClick={onClose}
            style={{ color:'#28396C60', padding:'6px', borderRadius:'8px', border:'none', background:'transparent', cursor:'pointer', display:'flex', alignItems:'center' }}
            onMouseEnter={e => { e.currentTarget.style.background='#28396C10'; e.currentTarget.style.color='#28396C'; }}
            onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#28396C60'; }}
          >
            <X size={16} />
          </button>
        </div>
        <div style={{ padding:'24px' }}>{children}</div>
      </div>
    </div>
  );
}
