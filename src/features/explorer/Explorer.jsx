import { memo, useCallback, useMemo, useRef, useState } from 'react';
import records from './records.json';
import './explorer.css';

const DocumentRow = memo(function DocumentRow({ item, selected, choose, index }) {
  return <tr aria-rowindex={index+2} aria-selected={selected}>
    <td><button aria-pressed={selected} onClick={() => choose(item.id)}>{item.id}</button></td>
    <td><span className={item.label}>{item.label}</span></td>
    <td>{item.words}</td><td>{item.chars}</td><td>{item.digits}</td><td>{item.questions}</td>
  </tr>;
});

const HEIGHT = 44;
const BUFFER = 5;
const VISIBLE = Math.ceil(480 / HEIGHT) + 1;

function Spacer({ count }) {
  return count > 0 ? <tr aria-hidden="true"><td colSpan={6} style={{ height: count * HEIGHT, padding: 0, border: 0 }}/></tr> : null;
}

export default function Explorer() {
  const [query, search] = useState('');
  const [label, filter] = useState('');
  const [selected, select] = useState('');
  const choose = useCallback(id => select(id), []);
  const viewport = useRef(null);
  const [offset, move] = useState(0);
  function reset() {
    viewport.current.scrollTop = 0;
    move(0);
  }
  const rows = useMemo(() => records.filter(r => (!label || r.label === label) &&
    r.id.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b) => b.words - a.words), [query, label]);
  // Keep the full scroll range while mounting only the viewport plus overscan.
  const start = Math.max(0, offset - BUFFER);
  const end = Math.min(rows.length, offset + VISIBLE + BUFFER);
  return <section className="panel explorer">
    <div className="tools">
      <input type="search" aria-label="Search document ID" placeholder="Search document ID" value={query} onChange={e => { reset(); search(e.target.value); }} />
      <select aria-label="Reference label" value={label} onChange={e => { reset(); filter(e.target.value); }}>
        <option value="">All labels</option><option>REAL</option><option>FAKE</option>
      </select>
      <strong>{rows.length.toLocaleString('en-US')} documents</strong>
    </div>
    <div className="scrollbox" ref={viewport} onScroll={e => move(Math.floor(e.currentTarget.scrollTop / HEIGHT))} tabIndex={0}>
      <table aria-label="Document statistics" aria-rowcount={rows.length+1}>
        <thead><tr>{['Document ID','Label','Words ↓','Characters','Digits','? marks'].map(x => <th key={x}>{x}</th>)}</tr></thead>
        <tbody>
          <Spacer count={start}/>
          {rows.slice(start,end).map((item, i) => <DocumentRow index={start+i} key={item.id} item={item} selected={selected === item.id} choose={choose}/>)}
          <Spacer count={rows.length-end}/>
        </tbody>
      </table>
      {!rows.length && <p>No matching documents</p>}
    </div>
    <p role="status">{selected ? 'Selected · ' + selected : 'Select a document ID to mark a row.'}</p>
    <p><a href="https://doi.org/10.3390/bdcc10060183">KazFakeCorpus</a> · CC BY 4.0 · Derived counts and original labels, including duplicate texts.</p>
  </section>;
}
