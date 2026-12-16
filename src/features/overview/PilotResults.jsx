import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import results from './pilot-results.json';
import './pilot.css';

const groups = { all: 'All languages', RU: 'Russian', KZ: 'Kazakh' };
const count = (value) => value.toLocaleString('en-US');

function ConfusionMatrix({ matrix }) {
  return (
    <table className="pilot-matrix">
      <caption>TF-IDF predictions by reference class</caption>
      <thead>
        <tr>
          <th scope="col">Reference</th>
          <th scope="col">Predicted REAL</th>
          <th scope="col">Predicted FAKE</th>
        </tr>
      </thead>
      <tbody>
        {results.matrixOrder.map((label, index) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            {matrix[index].map((value, column) => (
              <td key={column} className={column === index ? 'correct' : 'incorrect'}>{value}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ScoreBar({ label, score, color }) {
  return (
    <div className="pilot-score">
      <div><span>{label}</span><strong>{score.toFixed(3)}</strong></div>
      <div className="pilot-track" aria-hidden="true">
        <div style={{ width: `${score * 100}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

export default function PilotResults() {
  const [language, setLanguage] = useState('all');
  const group = results.external[language];
  const { primary, diagnostic } = results;
  const [[trueReal, falseFake], [falseReal, trueFake]] = group.model.confusion;
  const predictedReal = trueReal + falseReal;
  const predictedFake = trueFake + falseFake;
  return (
    <section aria-labelledby="pilot-title" className="pilot">
      <div className="pilot-heading">
        <div>
          <h2 id="pilot-title">KazFakeCorpus baseline</h2>
          <p>TF-IDF with logistic regression · {count(primary.unique)} unique training texts</p>
        </div>
        <div role="group" aria-label="Evaluation language" className="pilot-filters">
          {Object.entries(groups).map(([code, label]) => (
            <button key={code} type="button" aria-pressed={code === language} onClick={() => setLanguage(code)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="pilot-grid" aria-live="polite">
        <div className="panel pilot-panel">
          <h3>Macro-F1</h3>
          <p>External evaluation · {group.count} documents</p>
          <ScoreBar label="TF-IDF model" score={group.model.macroF1} color="var(--accent)" />
          <ScoreBar label={`Always predict ${results.constantClass}`} score={group.constant.macroF1} color="#8291ae" />
          <p className="pilot-caption">Each class contributes equally to this score, on a scale from 0 to 1.</p>
        </div>
        <div className="panel pilot-panel">
          <h3>Confusion matrix</h3>
          <p>Accuracy { (group.model.accuracy * 100).toFixed(1) }% · {trueReal + trueFake} correct out of {group.count}</p>
          <ConfusionMatrix matrix={group.model.confusion} />
          <p className="pilot-outcome">The model predicted REAL {predictedReal} times and FAKE {predictedFake} times. It missed {falseReal} of {group.classes.FAKE} FAKE documents.</p>
        </div>
      </div>
      <section className="panel pilot-panel pilot-findings">
        <h3>Why investigate the wording?</h3>
        <p>The strongest feature favoring FAKE was the term <strong lang="ru">“{diagnostic.strongestFakeFeature}”</strong>.
          It occurred in {diagnostic.trainingDocuments.FAKE} FAKE and {diagnostic.trainingDocuments.REAL} REAL training documents,
          and in {diagnostic.externalDocuments} of the {results.external.all.count} external documents.</p>
        <p>The training export contains synthetic examples. Different writing styles and sources may affect transfer. This exploratory run uses the published document labels. Local reviews are stored separately.</p>
        <div className="pilot-sources">
          <a className="text-link" href={results.source} target="_blank" rel="noreferrer">Dataset revision <ExternalLink size={13} /></a>
          <a className="text-link" href="https://doi.org/10.3390/bdcc10060183" target="_blank" rel="noreferrer">Lamasheva et al. (2026) <ExternalLink size={13} /></a>
        </div>
      </section>
    </section>
  );
}
