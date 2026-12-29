import { useState } from 'react';
import records from './records.json';
import './explorer.css';

function DocumentRow({ item, selected, choose }) {
  return <tr aria-selected={selected}>
    <td><button aria-pressed={selected} onClick={() => choose(item.id)}>{item.id}</button></td>
    <td><span className={item.label}>{item.label}</span></td>
    <td>{item.words}</td><td>{item.chars}</td><td>{item.digits}</td><td>{item.questions}</td>
  </tr>;
}

export default function Explorer() {
  const [query, search] = useState('');
  const [label, filter] = useState('');
  const [selected, select] = useState('');
  const choose = id => select(id);
  const rows = records.filter(r => (!label || r.label === label) &&
    r.id.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b) => b.words - a.words);
  return <section className="panel explorer">
    <div className="tools">
      <input type="search" aria-label="Search document ID" placeholder="Search document ID" value={query} onChange={e => search(e.target.value)} />
      <select aria-label="Reference label" value={label} onChange={e => filter(e.target.value)}>
        <option value="">All labels</option><option>REAL</option><option>FAKE</option>
      </select>
      <strong>{rows.length.toLocaleString('en-US')} documents</strong>
    </div>
    <div className="scrollbox" tabIndex={0}>
      <table aria-label="Document statistics" aria-rowcount={rows.length+1}>
        <thead><tr>{['Document ID','Label','Words ↓','Characters','Digits','? marks'].map(x => <th key={x}>{x}</th>)}</tr></thead>
        <tbody>
          {rows.map(item => <DocumentRow key={item.id} item={item} selected={selected === item.id} choose={choose}/>)}
        </tbody>
      </table>
      {!rows.length && <p>No matching documents</p>}
    </div>
    <p role="status">{selected ? 'Selected · ' + selected : 'Select a document ID to mark a row.'}</p>
    <p><a href="https://doi.org/10.3390/bdcc10060183">KazFakeCorpus</a> · CC BY 4.0 · Derived counts and original labels, including duplicate texts.</p>
  </section>;
}
