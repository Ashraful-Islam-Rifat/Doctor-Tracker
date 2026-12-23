'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { COLORS } from '@/lib/fields';

export default function Records({ path, noun, fields, filters = [], fixed = {}, canAdd, canEdit, canDelete, row }) {
  const [params, setParams] = useState({ page: 1 });
  const [search, setSearch] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const query = new URLSearchParams(Object.entries({ ...params, ...fixed }).filter(([, v]) => v)).toString();
  const set = (k, v) => setParams((p) => ({ ...p, [k]: v, page: 1 }));

  useEffect(() => {
    const t = setTimeout(() => setParams((p) => ((p.q || '') === search ? p : { ...p, q: search, page: 1 })), 300);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    const c = new AbortController();
    api(`${path}?${query}`, { signal: c.signal })
      .then((d) => { setData(d); setError(''); })
      .catch((e) => e.name !== 'AbortError' && setError(e.message));
    return () => c.abort();
  }, [path, query, version]);

  async function save(e) {
    e.preventDefault();
    const body = { ...Object.fromEntries(new FormData(e.target)), ...(!editing._id && fixed) };
    setBusy(true);
    try {
      await api(editing._id ? `${path}/${editing._id}` : path, { method: editing._id ? 'PATCH' : 'POST', body });
      setEditing(null);
      setError('');
      setVersion((v) => v + 1);
    } catch (err) { setError(err.message); }
    setBusy(false);
  }

  async function remove(r) {
    if (!confirm(`Delete ${r.name}?`)) return;
    try {
      await api(`${path}/${r._id}`, { method: 'DELETE' });
      if (data.items.length === 1 && params.page > 1) setParams((p) => ({ ...p, page: p.page - 1 }));
      else setVersion((v) => v + 1);
    } catch (err) { setError(err.message); }
  }

  return (
    <section>
      <div className="tools">
        <input type="search" placeholder={`Search ${noun}s`} aria-label={`Search ${noun}s`} value={search} onChange={(e) => setSearch(e.target.value)} />
        {filters.map((f) => (
          <select key={f.name} aria-label={f.label} onChange={(e) => set(f.name, e.target.value)}>
            <option value="">{f.label}</option>
            {f.options.map((o) => <option key={o}>{o}</option>)}
          </select>
        ))}
        <label>From<input type="date" onChange={(e) => set('from', e.target.value)} /></label>
        <label>To<input type="date" onChange={(e) => set('to', e.target.value)} /></label>
        {canAdd && <button onClick={() => { setError(''); setEditing({}); }}>Add {noun}</button>}
      </div>
      {error && !editing && <p className="error" role="alert">{error}</p>}
      {!data ? !error && <p className="note">Loading…</p> : !data.items.length ? <p className="note">No {noun}s found. Change the search or filters{canAdd && `, or add a ${noun}`}.</p> : (
        <ul className="list">
          {data.items.map((r) => (
            <li key={r._id} style={{ borderLeftColor: COLORS[r.condition] }}>
              <div>{row(r)}</div>
              {canEdit && <button className="quiet" onClick={() => { setError(''); setEditing(r); }}>Edit</button>}
              {canDelete && <button className="quiet danger" onClick={() => remove(r)}>Delete</button>}
            </li>
          ))}
        </ul>
      )}
      {data && (
        <div className="pager">
          <button className="quiet" disabled={params.page <= 1} onClick={() => setParams((p) => ({ ...p, page: p.page - 1 }))}>Previous</button>
          <span>Page {data.page} of {data.pages} ({data.total} total)</span>
          <button className="quiet" disabled={data.page >= data.pages} onClick={() => setParams((p) => ({ ...p, page: p.page + 1 }))}>Next</button>
        </div>
      )}
      {editing && (
        <div className="overlay">
          <form onSubmit={save}>
            <h2>{editing._id ? 'Edit' : 'Add'} {noun}</h2>
            {fields.map((f) => (
              <label key={f.name}>{f.label}
                {f.options
                  ? <select name={f.name} defaultValue={editing[f.name] || f.options[0]}>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
                  : <input name={f.name} type={f.type || 'text'} defaultValue={editing[f.name] ?? ''} required />}
              </label>
            ))}
            {error && <p className="error" role="alert">{error}</p>}
            <button disabled={busy}>{busy ? 'Saving…' : `Save ${noun}`}</button>
            <button type="button" className="quiet" onClick={() => { setError(''); setEditing(null); }}>Cancel</button>
          </form>
        </div>
      )}
    </section>
  );
}
