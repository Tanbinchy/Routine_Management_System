import { useState } from 'react';
import { Search, Plus } from 'lucide-react';

export default function DataTable({ title, columns, data, loading, onAdd, addLabel='Add New', searchKey='name' }) {
  const [search, setSearch] = useState('');
  const filtered = data.filter(row =>
    String(row[searchKey]||'').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'16px', color:'#28396C' }}>{title}</h2>
          <p style={{ fontSize:'12px', color:'#28396C', opacity:0.45, marginTop:'2px' }}>{data.length} records</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={13} style={{ position:'absolute', left:'12px', top:'50%', transform:'translateY(-50%)', color:'#28396C60' }} />
            <input type="text" placeholder="Search…" value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                paddingLeft:'34px', height:'36px', fontSize:'13px', width:'180px',
                border:'2px solid #EAE6BC', borderRadius:'10px', outline:'none',
                color:'#28396C', background:'#fff', fontFamily:'DM Sans, sans-serif',
              }}
              onFocus={e => { e.target.style.borderColor = '#28396C60'; }}
              onBlur={e  => { e.target.style.borderColor = '#EAE6BC'; }}
            />
          </div>
          {onAdd && (
            <button onClick={onAdd} className="btn-primary">
              <Plus size={14} />{addLabel}
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
          <thead>
            <tr style={{ borderBottom:'2px solid #EAE6BC' }}>
              {columns.map(col => (
                <th key={col.key} style={{
                  textAlign:'left', padding:'8px 16px 10px 0',
                  fontSize:'11px', fontWeight:700, color:'#28396C', opacity:0.45,
                  letterSpacing:'0.08em', textTransform:'uppercase', whiteSpace:'nowrap'
                }}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={columns.length} style={{ textAlign:'center', padding:'60px 0', color:'#28396C80' }}>
                <div style={{ width:'20px', height:'20px', border:'2px solid #28396C20', borderTopColor:'#28396C',
                  borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 8px' }} />
                Loading…
              </td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={columns.length} style={{ textAlign:'center', padding:'60px 0', color:'#28396C50', fontSize:'13px' }}>
                {search ? `No results for "${search}"` : 'No records yet — add one to get started'}
              </td></tr>
            ) : filtered.map(row => (
              <tr key={row._id}
                style={{ borderBottom:'1px solid #EAE6BC' }}
                onMouseEnter={e => e.currentTarget.style.background = '#B5E18B10'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {columns.map(col => (
                  <td key={col.key} style={{ padding:'12px 16px 12px 0', color:'#28396C', verticalAlign:'middle' }}>
                    {col.render ? col.render(row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
