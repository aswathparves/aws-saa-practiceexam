import { useState, useEffect, useRef } from "react";

const PASS = 720;
const EXAM_S = 130 * 60;
const DEMO_S = 10 * 60;
const SET = 65;
const DN = 10;

const CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
.app { background: #090c14; color: #dde3f0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif; min-height: 100vh; }
.app *::-webkit-scrollbar { width: 4px; }
.app *::-webkit-scrollbar-thumb { background: #252840; border-radius: 2px; }

/* ── Landing ─────────────────────────────────────────── */
.land { min-height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:2rem; gap:1.5rem; }
.land-logo { font-size:2rem; font-weight:700; letter-spacing:-0.04em; }
.land-logo em { color:#f59e0b; font-style:normal; }
.land-sub { font-size:0.8rem; text-transform:uppercase; letter-spacing:0.15em; color:#475569; }
.stats-row { display:flex; gap:1rem; }
.stat-card { background:#111520; border:1px solid #1e2236; border-radius:10px; padding:1rem 1.25rem; text-align:center; min-width:110px; }
.stat-val { font-size:1.75rem; font-weight:700; color:#f59e0b; font-variant-numeric:tabular-nums; }
.stat-lbl { font-size:0.7rem; text-transform:uppercase; letter-spacing:0.1em; color:#475569; margin-top:2px; }
.upload-box { width:100%; max-width:560px; border:2px dashed #252840; border-radius:12px; padding:2rem; text-align:center; cursor:pointer; transition:all .2s; background:#0d1020; }
.upload-box:hover,.upload-box.over { border-color:#f59e0b; background:rgba(245,158,11,.04); }
.upload-box.done { border-style:solid; border-color:#22c55e; }
.upload-icon { font-size:1.75rem; margin-bottom:.5rem; }
.upload-txt { color:#94a3b8; font-size:.9rem; }
.upload-hint { color:#475569; font-size:.75rem; margin-top:.25rem; }
.btn-row { display:flex; gap:.75rem; width:100%; max-width:560px; }
.btn { display:inline-flex; align-items:center; justify-content:center; gap:.4rem; padding:.7rem 1.4rem; border-radius:8px; border:none; font-family:inherit; font-size:.88rem; font-weight:600; cursor:pointer; transition:all .15s; flex:1; }
.btn-prime { background:#f59e0b; color:#1a0a00; }
.btn-prime:hover { background:#fbbf24; transform:translateY(-1px); }
.btn-ghost { background:#111520; color:#94a3b8; border:1px solid #1e2236; }
.btn-ghost:hover { background:#161b2c; color:#dde3f0; }
.btn-red { background:#ef4444; color:#fff; }
.btn-red:hover { background:#f87171; }
.fmt-guide { width:100%; max-width:560px; background:#0d1020; border:1px solid #1e2236; border-radius:8px; overflow:hidden; }
.fmt-guide summary { padding:.75rem 1rem; cursor:pointer; color:#64748b; font-size:.8rem; font-weight:500; list-style:none; }
.fmt-guide summary::-webkit-details-marker { display:none; }
.fmt-guide[open] summary { border-bottom:1px solid #1e2236; }
.fmt-code { padding:.75rem 1rem; font-family:'Courier New',monospace; font-size:.72rem; color:#60a5fa; white-space:pre; overflow-x:auto; line-height:1.5; }
.err { color:#ef4444; font-size:.8rem; text-align:center; }
.ok  { color:#22c55e; font-size:.8rem; text-align:center; }

/* ── Exam ────────────────────────────────────────────── */
.exam { display:flex; flex-direction:column; height:100vh; overflow:hidden; }
.topbar { display:flex; align-items:center; justify-content:space-between; padding:0 1rem; height:50px; background:#0d1020; border-bottom:1px solid #1e2236; flex-shrink:0; gap:1rem; }
.topbar-brand { font-weight:700; font-size:.82rem; color:#f59e0b; letter-spacing:.06em; white-space:nowrap; }
.prog-chip { font-size:.78rem; font-variant-numeric:tabular-nums; color:#64748b; background:#111520; border:1px solid #1e2236; border-radius:4px; padding:.2rem .6rem; white-space:nowrap; }
.timer { font-size:1.05rem; font-weight:600; font-variant-numeric:tabular-nums; padding:.3rem .9rem; border-radius:6px; }
.t-ok   { background:rgba(34,197,94,.1);  color:#22c55e; border:1px solid rgba(34,197,94,.2); }
.t-warn { background:rgba(249,115,22,.1); color:#f97316; border:1px solid rgba(249,115,22,.25); }
.t-crit { background:rgba(239,68,68,.15); color:#ef4444; border:1px solid rgba(239,68,68,.3); animation:blink 1s infinite; }
@keyframes blink { 0%,100%{opacity:1} 50%{opacity:.55} }
.topbar-right { display:flex; align-items:center; gap:.6rem; }
.exam-body { display:flex; flex:1; overflow:hidden; }

/* Sidebar */
.sidebar { width:200px; flex-shrink:0; background:#0d1020; border-right:1px solid #1e2236; overflow-y:auto; padding:.875rem; }
.sb-title { font-size:.68rem; text-transform:uppercase; letter-spacing:.12em; color:#334155; font-weight:600; margin-bottom:.6rem; }
.q-grid { display:grid; grid-template-columns:repeat(5,1fr); gap:3px; margin-bottom:1rem; }
.qd { aspect-ratio:1; display:flex; align-items:center; justify-content:center; font-size:.62rem; font-weight:600; border-radius:4px; cursor:pointer; border:1px solid transparent; transition:all .1s; }
.qd-u { background:#141726; color:#334155; border-color:#1e2236; }
.qd-a { background:rgba(245,158,11,.14); color:#f59e0b; border-color:rgba(245,158,11,.28); }
.qd-f { background:rgba(249,115,22,.14); color:#f97316; border-color:rgba(249,115,22,.32); }
.qd-cur { box-shadow:0 0 0 2px #f59e0b !important; }
.qd:hover { filter:brightness(1.4); }
.legend { display:flex; flex-direction:column; gap:.35rem; }
.leg { display:flex; align-items:center; gap:.45rem; font-size:.7rem; color:#475569; }
.leg-dot { width:10px; height:10px; border-radius:2px; flex-shrink:0; }

/* Question panel */
.qpanel { flex:1; overflow-y:auto; padding:1.75rem; }
.qpanel-inner { max-width:720px; }
.q-header { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; margin-bottom:1.1rem; }
.q-tags { display:flex; align-items:center; gap:.5rem; flex-wrap:wrap; }
.q-num-badge { background:#f59e0b; color:#1a0a00; font-size:.75rem; font-weight:700; padding:.18rem .6rem; border-radius:3px; }
.domain-badge { background:#111520; border:1px solid #1e2236; color:#64748b; font-size:.7rem; padding:.18rem .55rem; border-radius:3px; }
.multi-badge { background:rgba(96,165,250,.1); border:1px solid rgba(96,165,250,.22); color:#60a5fa; font-size:.7rem; font-weight:600; padding:.18rem .55rem; border-radius:3px; }
.flag-btn { display:inline-flex; align-items:center; gap:.3rem; padding:.32rem .7rem; border-radius:6px; border:1px solid #1e2236; background:#111520; color:#64748b; font-size:.78rem; font-weight:500; cursor:pointer; transition:all .15s; font-family:inherit; white-space:nowrap; }
.flag-btn:hover { border-color:#f97316; color:#f97316; }
.flag-btn.on { background:rgba(249,115,22,.1); border-color:rgba(249,115,22,.3); color:#f97316; }
.q-text { font-size:.98rem; line-height:1.68; color:#dde3f0; margin-bottom:1.4rem; }
.opts { display:flex; flex-direction:column; gap:.5rem; margin-bottom:1.75rem; }
.opt { display:flex; align-items:flex-start; gap:.8rem; padding:.8rem .95rem; border-radius:8px; border:1px solid #1e2236; background:#0d1020; cursor:pointer; transition:all .15s; }
.opt:hover { border-color:#f59e0b; background:rgba(245,158,11,.04); }
.opt.sel { border-color:#f59e0b; background:rgba(245,158,11,.07); }
.opt-key { width:26px; height:26px; border-radius:4px; display:flex; align-items:center; justify-content:center; font-size:.78rem; font-weight:700; flex-shrink:0; background:#141726; color:#64748b; border:1px solid #252840; transition:all .15s; }
.opt.sel .opt-key { background:#f59e0b; color:#1a0a00; border-color:#f59e0b; }
.opt-txt { font-size:.88rem; line-height:1.52; color:#dde3f0; padding-top:2px; }
.q-nav { display:flex; align-items:center; justify-content:space-between; gap:1rem; }
.nav-pos { font-size:.78rem; color:#334155; font-variant-numeric:tabular-nums; }

/* Modal */
.modal-bg { position:fixed; inset:0; background:rgba(0,0,0,.72); display:flex; align-items:center; justify-content:center; z-index:100; }
.modal { background:#111520; border:1px solid #1e2236; border-radius:12px; padding:1.5rem; max-width:380px; width:90%; }
.modal h3 { font-size:1.05rem; margin-bottom:.4rem; }
.modal p { color:#64748b; font-size:.85rem; line-height:1.55; margin-bottom:1rem; }
.modal-stats { background:#090c14; border-radius:8px; padding:.7rem 1rem; margin-bottom:1rem; display:flex; gap:1.5rem; }
.ms label { font-size:.68rem; text-transform:uppercase; letter-spacing:.08em; color:#334155; display:block; margin-bottom:.15rem; }
.ms span { font-size:1.3rem; font-weight:700; font-variant-numeric:tabular-nums; }
.modal-btns { display:flex; gap:.6rem; justify-content:flex-end; }
.modal-btns .btn { flex:0 1 auto; }

/* ── Review ──────────────────────────────────────────── */
.review { padding:1.75rem; max-width:860px; margin:0 auto; }
.score-card { background:linear-gradient(160deg,#111520 0%,#151b2c 100%); border:1px solid #1e2236; border-radius:14px; padding:2rem; text-align:center; margin-bottom:1.5rem; }
.sc-label { font-size:.72rem; text-transform:uppercase; letter-spacing:.14em; color:#334155; margin-bottom:.35rem; }
.sc-num { font-size:5rem; font-weight:700; line-height:1; font-variant-numeric:tabular-nums; margin-bottom:.4rem; }
.sc-pass { color:#22c55e; }
.sc-fail { color:#ef4444; }
.sc-badge { display:inline-block; padding:.28rem 1rem; border-radius:20px; font-size:.82rem; font-weight:700; letter-spacing:.1em; text-transform:uppercase; margin-bottom:1.4rem; }
.badge-p { background:rgba(34,197,94,.12); color:#22c55e; border:1px solid rgba(34,197,94,.28); }
.badge-f { background:rgba(239,68,68,.1); color:#ef4444; border:1px solid rgba(239,68,68,.28); }
.sc-stats { display:flex; justify-content:center; gap:2.5rem; flex-wrap:wrap; }
.scs { text-align:center; }
.scs-v { font-size:1.6rem; font-weight:700; font-variant-numeric:tabular-nums; }
.scs-l { font-size:.68rem; text-transform:uppercase; letter-spacing:.1em; color:#334155; margin-top:1px; }

/* Tabs */
.tabs { display:flex; border-bottom:1px solid #1e2236; margin-bottom:1.25rem; gap:.15rem; }
.tab { padding:.55rem 1rem; font-size:.83rem; font-weight:500; border:none; background:transparent; color:#475569; cursor:pointer; border-bottom:2px solid transparent; transition:all .15s; font-family:inherit; display:inline-flex; align-items:center; gap:.35rem; }
.tab:hover { color:#94a3b8; }
.tab.act { color:#f59e0b; border-bottom-color:#f59e0b; }
.t-cnt { display:inline-flex; align-items:center; justify-content:center; min-width:18px; height:18px; border-radius:9px; font-size:.65rem; font-family:monospace; padding:0 4px; }
.tc-ok { background:rgba(34,197,94,.18); color:#22c55e; }
.tc-ng { background:rgba(239,68,68,.16); color:#ef4444; }
.tc-sk { background:#141726; color:#475569; }

/* Review cards */
.rcard { background:#0d1020; border:1px solid #1e2236; border-radius:10px; padding:1.1rem; margin-bottom:.875rem; }
.rc-top { display:flex; align-items:flex-start; gap:.75rem; margin-bottom:.6rem; flex-wrap:wrap; }
.rc-chip { font-size:.68rem; font-weight:700; padding:.18rem .5rem; border-radius:3px; text-transform:uppercase; letter-spacing:.05em; }
.ch-ok { background:rgba(34,197,94,.12); color:#22c55e; }
.ch-ng { background:rgba(239,68,68,.1); color:#ef4444; }
.ch-sk { background:#141726; color:#475569; }
.rc-q { font-size:.88rem; line-height:1.58; margin-bottom:.75rem; }
.ropts { display:flex; flex-direction:column; gap:.3rem; margin-bottom:.75rem; }
.ropt { display:flex; align-items:flex-start; gap:.55rem; padding:.48rem .7rem; border-radius:6px; font-size:.82rem; line-height:1.45; }
.ro-n { background:#111520; color:#64748b; }
.ro-c { background:rgba(34,197,94,.08); color:#22c55e; }
.ro-w { background:rgba(239,68,68,.08); color:#ef4444; }
.rk { font-weight:700; flex-shrink:0; font-family:monospace; }
.rm { font-size:.68rem; margin-left:auto; flex-shrink:0; opacity:.8; padding-left:.5rem; }

/* Explanation */
.exp-sep { border-top:1px solid #1e2236; padding-top:.7rem; margin-top:.7rem; }
.exp-btn { display:inline-flex; align-items:center; gap:.35rem; padding:.38rem .8rem; border-radius:6px; border:1px solid #1e2236; background:#111520; color:#64748b; font-size:.78rem; cursor:pointer; transition:all .15s; font-family:inherit; }
.exp-btn:hover:not(:disabled) { border-color:#f59e0b; color:#f59e0b; background:rgba(245,158,11,.05); }
.exp-btn:disabled { opacity:.45; cursor:not-allowed; }
.exp-box { background:#090c14; border-radius:8px; padding:.9rem 1rem; margin-top:.7rem; }
.exp-concept { font-size:.7rem; font-weight:700; text-transform:uppercase; letter-spacing:.12em; color:#f59e0b; margin-bottom:.7rem; }
.exp-sh { font-size:.68rem; text-transform:uppercase; letter-spacing:.1em; color:#334155; font-weight:600; margin-bottom:.25rem; }
.exp-txt { font-size:.82rem; color:#94a3b8; line-height:1.58; margin-bottom:.65rem; }
.exp-txt:last-child { margin-bottom:0; }
.dispute { background:rgba(239,68,68,.07); border:1px solid rgba(239,68,68,.22); border-radius:6px; padding:.55rem .8rem; font-size:.79rem; color:#f87171; line-height:1.5; margin-top:.65rem; }
.dispute strong { display:block; font-size:.68rem; text-transform:uppercase; letter-spacing:.08em; margin-bottom:.2rem; }

.review-actions { display:flex; gap:.75rem; margin-top:2rem; flex-wrap:wrap; }
.review-actions .btn { flex:0 1 auto; }
`;

const DQ = [
  { id:1, question:"A company runs an application on Amazon EC2 instances that need to access an Amazon S3 bucket. The security team requires that NO long-term credentials be stored on EC2 instances. What is the MOST secure solution?", options:["A. Create an IAM user with S3 full access and embed access keys in the application code","B. Attach an IAM role with required S3 permissions directly to the EC2 instances","C. Make the S3 bucket public so EC2 instances can access it without credentials","D. Store IAM user credentials in AWS Systems Manager Parameter Store on the instances"], answer:"B", domain:"Design Secure Architectures" },
  { id:2, question:"A web application experiences unpredictable traffic spikes. EC2 instances sit behind an Application Load Balancer. A Solutions Architect needs to automatically scale the fleet based on CPU utilization. Which service should be configured?", options:["A. AWS Elastic Beanstalk","B. Amazon EC2 Auto Scaling","C. AWS Lambda","D. Amazon ECS Fargate"], answer:"B", domain:"Design Resilient Architectures" },
  { id:3, question:"An application needs to store user session data requiring sub-millisecond response times. The data is temporary and need not persist beyond the session. Which AWS service is BEST suited?", options:["A. Amazon RDS for MySQL","B. Amazon DynamoDB with on-demand capacity","C. Amazon ElastiCache for Redis","D. Amazon S3 Standard with Transfer Acceleration"], answer:"C", domain:"Design Performant Architectures" },
  { id:4, question:"A company processes financial transactions that MUST be handled in exactly the order received. Each transaction must be processed exactly once. Which AWS service meets these requirements?", options:["A. Amazon SQS Standard Queue","B. Amazon SNS with multiple subscribers","C. Amazon SQS FIFO Queue","D. Amazon EventBridge"], answer:"C", domain:"Design Resilient Architectures" },
  { id:5, question:"An RDS MySQL database is experiencing high read load. Write operations remain manageable. What should a Solutions Architect configure to improve read performance with MINIMAL application changes?", options:["A. Upgrade to a larger RDS instance class","B. Create one or more RDS Read Replicas","C. Enable Multi-AZ deployment on the RDS instance","D. Enable automated backups with a longer retention period"], answer:"B", domain:"Design Performant Architectures" },
  { id:6, question:"A Solutions Architect must ensure that S3 objects cannot be deleted or overwritten for exactly 7 years to meet regulatory compliance. Which feature should be configured?", options:["A. S3 Versioning enabled on the bucket","B. S3 Object Lock in Compliance mode with a 7-year retention period","C. S3 Lifecycle policy to transition to Glacier after creation","D. S3 Cross-Region Replication to a backup bucket"], answer:"B", domain:"Design Secure Architectures" },
  { id:7, question:"A company runs batch workloads that can tolerate interruptions and restart from checkpoints. Workloads run 4–6 hours daily. Cost optimization is the TOP priority. Which EC2 purchasing option is recommended?", options:["A. On-Demand Instances","B. Reserved Instances (1-year, All Upfront)","C. Spot Instances","D. Dedicated Hosts"], answer:"C", domain:"Design Cost-Optimized Architectures" },
  { id:8, question:"A Lambda function experiences cold starts causing latency spikes during peak traffic. The function handles real-time payment processing requiring consistent low latency. What is the BEST solution?", options:["A. Increase the Lambda function timeout from 3 seconds to 30 seconds","B. Configure Lambda Provisioned Concurrency for the function","C. Deploy the function in multiple AWS Regions simultaneously","D. Increase Lambda memory to the maximum 10,240 MB"], answer:"B", domain:"Design Performant Architectures" },
  { id:9, question:"A company needs to give a third-party auditor temporary 24-hour access to review CloudTrail logs and CloudWatch metrics. Which approach BEST follows the principle of least privilege?", options:["A. Create an IAM user with read-only permissions and share the credentials temporarily","B. Share the root account credentials for 24 hours only","C. Create an IAM role with required read-only permissions and allow the auditor to assume it","D. Make CloudTrail S3 bucket publicly accessible for 24 hours"], answer:"C", domain:"Design Secure Architectures" },
  { id:10, question:"A company stores compliance documents in S3 for 10 years, then must automatically delete them. Documents are rarely accessed but must be retrievable within 12 hours. Which combination achieves this? (SELECT TWO)", options:["A. S3 Intelligent-Tiering storage class applied immediately","B. S3 Glacier Flexible Retrieval as the initial storage class","C. S3 Lifecycle policy to expire (delete) objects after 10 years","D. S3 Cross-Region Replication to a secondary region","E. S3 Versioning enabled on the bucket"], answer:"B,C", domain:"Design Cost-Optimized Architectures" },
];

// ── Utils ─────────────────────────────────────────────────────────────────
const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = 0 | Math.random() * (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const fmt = s => `${String(0 | s / 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

const scaled = (c, t) => Math.min(1000, Math.round(100 + (c / t) * 900));

const normAns = a => {
  if (!a) return [];
  return (Array.isArray(a) ? a : String(a).split(','))
    .map(x => x.trim().replace(/^([A-E])[.\s].*/i, '$1').toUpperCase())
    .filter(Boolean).sort();
};

const checkAns = (u, c) => {
  const nu = normAns(u), nc = normAns(c);
  return nu.length > 0 && nu.length === nc.length && nu.every((v, i) => v === nc[i]);
};

const isMulti = q => {
  const t = q.question.toLowerCase();
  return /select\s+(two|three|2|3)|choose\s+(two|three|2|3)/i.test(t) || normAns(q.answer).length > 1;
};

const getKey = opt => (opt.trim().match(/^([A-E])[.\)]/i) || [])[1]?.toUpperCase() || opt[0]?.toUpperCase();

const parseJ = text => {
  try {
    const d = JSON.parse(text);
    if (!Array.isArray(d)) return null;
    const q = d.map((q, i) => ({
      id: q.id ?? i + 1,
      question: q.question,
      options: Array.isArray(q.options) ? q.options : Object.values(q.options || {}),
      answer: q.answer || q.correct_answer || q.correctAnswer || '',
      domain: q.domain || q.category || 'AWS SAA',
    })).filter(q => q.question && q.options?.length >= 2 && q.answer);
    return q.length ? q : null;
  } catch { return null; }
};

// ── Landing ───────────────────────────────────────────────────────────────
function Landing({ onStart }) {
  const [drag, setDrag] = useState(false);
  const [loaded, setLoaded] = useState(null);
  const [err, setErr] = useState('');
  const ref = useRef();

  const load = file => {
    const r = new FileReader();
    r.onload = e => {
      const q = parseJ(e.target.result);
      if (!q) { setErr('Could not parse JSON. Check the format guide below.'); setLoaded(null); return; }
      setLoaded(q); setErr('');
    };
    r.readAsText(file);
  };

  const sets = loaded ? Math.floor(loaded.length / SET) : 0;

  return (
    <div className="land">
      <div className="land-logo">AWS<em>SAA</em>·PRO</div>
      <div className="land-sub">Solutions Architect Associate — Exam Simulator</div>

      {loaded && (
        <div className="stats-row">
          {[['Questions', loaded.length], ['Exam Sets', sets], ['Per Set', SET], ['Pass Score', 720]].map(([l, v]) => (
            <div className="stat-card" key={l}><div className="stat-val">{v}</div><div className="stat-lbl">{l}</div></div>
          ))}
        </div>
      )}

      <div
        className={`upload-box${drag ? ' over' : ''}${loaded ? ' done' : ''}`}
        onDragOver={e => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={e => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files[0]; if (f) load(f); }}
        onClick={() => ref.current?.click()}
      >
        <input ref={ref} type="file" accept=".json" style={{ display: 'none' }} onChange={e => { if (e.target.files[0]) load(e.target.files[0]); }} />
        <div className="upload-icon">{loaded ? '✅' : '📄'}</div>
        <div className="upload-txt">{loaded ? `${loaded.length} questions loaded — ready to start` : 'Drop your questions.json here or click to browse'}</div>
        <div className="upload-hint">{loaded ? 'Click to load a different file' : 'See format guide below if you need help'}</div>
      </div>

      {err && <div className="err">{err}</div>}

      <div className="btn-row">
        {loaded && <button className="btn btn-prime" onClick={() => onStart(loaded, false)}>▶ Start Exam (65 Q · 130 min)</button>}
        <button className="btn btn-ghost" onClick={() => onStart(DQ, true)}>{loaded ? '🧪 Demo' : '🧪 Try Demo First (10 Q · 10 min)'}</button>
      </div>

      <details className="fmt-guide">
        <summary>📋 JSON Format Reference (click to expand)</summary>
        <pre className="fmt-code">{`[
  {
    "id": 1,
    "question": "A company needs to...",
    "options": [
      "A. Amazon S3 Standard",
      "B. Amazon ElastiCache for Redis",
      "C. Amazon RDS MySQL",
      "D. Amazon DynamoDB"
    ],
    "answer": "B",
    "domain": "Design Performant Architectures"
  },
  {
    "id": 2,
    "question": "Which TWO services... (SELECT TWO)",
    "options": ["A. ...", "B. ...", "C. ...", "D. ...", "E. ..."],
    "answer": "A,C"
  }
]`}</pre>
      </details>
    </div>
  );
}

// ── Exam ──────────────────────────────────────────────────────────────────
function Exam({ questions, idx, setIdx, answers, flagged, timeLeft, onAns, onFlag, onSubmit }) {
  const q = questions[idx];
  const multi = isMulti(q);
  const userAns = answers[q.id];
  const selKeys = userAns ? (Array.isArray(userAns) ? userAns : [userAns]) : [];
  const isFlagged = flagged.has(q.id);

  const tc = timeLeft > 30 * 60 ? 't-ok' : timeLeft > 10 * 60 ? 't-warn' : 't-crit';

  const click = key => {
    if (multi) {
      const prev = Array.isArray(userAns) ? [...userAns] : [];
      onAns(q.id, prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key].sort());
    } else {
      onAns(q.id, key);
    }
  };

  const answered = Object.entries(answers).filter(([, v]) => Array.isArray(v) ? v.length > 0 : !!v).length;

  return (
    <div className="exam">
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
          <span className="topbar-brand">AWSSAA·PRO</span>
          <span className="prog-chip">{answered}/{questions.length} answered</span>
          {flagged.size > 0 && <span className="prog-chip" style={{ color: '#f97316' }}>{flagged.size} flagged</span>}
        </div>
        <div className={`timer ${tc}`}>⏱ {fmt(timeLeft)}</div>
        <div className="topbar-right">
          <button className="btn btn-red" style={{ flex: 'none', padding: '.4rem 1rem', fontSize: '.8rem' }} onClick={onSubmit}>Submit Exam</button>
        </div>
      </div>

      <div className="exam-body">
        {/* Sidebar */}
        <div className="sidebar">
          <div className="sb-title">Questions</div>
          <div className="q-grid">
            {questions.map((qs, i) => {
              const a = answers[qs.id];
              const hasAns = Array.isArray(a) ? a.length > 0 : !!a;
              const fl = flagged.has(qs.id);
              const cls = `qd ${fl ? 'qd-f' : hasAns ? 'qd-a' : 'qd-u'}${i === idx ? ' qd-cur' : ''}`;
              return <div key={qs.id} className={cls} onClick={() => setIdx(i)} title={`Q${i + 1}`}>{i + 1}</div>;
            })}
          </div>
          <div className="legend">
            {[['rgba(245,158,11,.3)', 'rgba(245,158,11,.4)', 'Answered'],
              ['rgba(249,115,22,.28)', 'rgba(249,115,22,.4)', 'Flagged'],
              ['#141726', '#1e2236', 'Unanswered']].map(([bg, bd, label]) => (
              <div className="leg" key={label}>
                <div className="leg-dot" style={{ background: bg, border: `1px solid ${bd}` }} />
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Question panel */}
        <div className="qpanel">
          <div className="qpanel-inner">
            <div className="q-header">
              <div className="q-tags">
                <span className="q-num-badge">Q{idx + 1}</span>
                {q.domain && <span className="domain-badge">{q.domain}</span>}
                {multi && <span className="multi-badge">◈ MULTIPLE ANSWERS</span>}
              </div>
              <button className={`flag-btn${isFlagged ? ' on' : ''}`} onClick={() => onFlag(q.id)}>
                {isFlagged ? '🚩 Flagged' : '⚑ Flag'}
              </button>
            </div>

            <div className="q-text">{q.question}</div>

            <div className="opts">
              {q.options.map(opt => {
                const key = getKey(opt);
                const text = opt.replace(/^[A-E][.\)]\s*/i, '');
                const sel = selKeys.includes(key);
                return (
                  <div key={key} className={`opt${sel ? ' sel' : ''}`} onClick={() => click(key)}>
                    <div className="opt-key">{key}</div>
                    <div className="opt-txt">{text}</div>
                  </div>
                );
              })}
            </div>

            <div className="q-nav">
              <button className="btn btn-ghost" style={{ flex: 'none', padding: '.55rem 1.1rem' }} disabled={idx === 0} onClick={() => setIdx(i => i - 1)}>← Prev</button>
              <span className="nav-pos">{idx + 1} / {questions.length}</span>
              {idx < questions.length - 1
                ? <button className="btn btn-prime" style={{ flex: 'none', padding: '.55rem 1.1rem' }} onClick={() => setIdx(i => i + 1)}>Next →</button>
                : <button className="btn btn-red" style={{ flex: 'none', padding: '.55rem 1.1rem' }} onClick={onSubmit}>Submit →</button>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Review ────────────────────────────────────────────────────────────────
function Review({ questions, answers, onRetake, onNew }) {
  const [tab, setTab] = useState('all');
  const [exps, setExps] = useState({});
  const [loading, setLoading] = useState(null);

  const correct = questions.filter(q => checkAns(answers[q.id], q.answer));
  const skipped = questions.filter(q => { const a = answers[q.id]; return !a || (Array.isArray(a) && !a.length); });
  const wrong   = questions.filter(q => { const a = answers[q.id]; return (a && (Array.isArray(a) ? a.length > 0 : true)) && !checkAns(a, q.answer); });
  const score   = scaled(correct.length, questions.length);
  const passed  = score >= PASS;
  const pct     = Math.round((correct.length / questions.length) * 100);

  const lists = { all: questions, correct, wrong, skipped };
  const show  = lists[tab] || questions;

  const getExp = async q => {
    if (exps[q.id] || loading) return;
    setLoading(q.id);
    try {
      const userAns = answers[q.id];
      const prompt = `You are an AWS Solutions Architect Associate certification expert. A student just answered this exam question.

Question: ${q.question}

Options:
${q.options.join('\n')}

Stated correct answer in the dump: ${Array.isArray(q.answer) ? q.answer.join(',') : q.answer}
Student's answer: ${userAns ? (Array.isArray(userAns) ? userAns.join(',') : userAns) : 'Not answered'}

Respond ONLY with valid JSON (no markdown fences), this exact shape:
{
  "concept": "Core AWS concept being tested (6-9 words)",
  "whyCorrect": "Why the correct answer is right — 2-3 clear sentences referencing specific AWS behavior",
  "whyWrong": "Why the other options fail — 1 sentence per wrong option, all in one paragraph",
  "dispute": false,
  "disputeReason": ""
}

If you believe the stated correct answer is factually incorrect per current AWS documentation, set dispute to true and explain why in disputeReason. This is how students catch wrong dump answers.`;

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 700,
          messages: [{ role: "user", content: prompt }]
        })
      });
      const data = await res.json();
      const raw = data.content?.[0]?.text || '{}';
      const parsed = JSON.parse(raw.replace(/```json|```/g, '').trim());
      setExps(p => ({ ...p, [q.id]: parsed }));
    } catch {
      setExps(p => ({ ...p, [q.id]: { concept: 'Explanation unavailable', whyCorrect: 'Could not load. Please try again.', whyWrong: '', dispute: false } }));
    }
    setLoading(null);
  };

  const Card = ({ q }) => {
    const a = answers[q.id];
    const isOk = checkAns(a, q.answer);
    const isSk = !a || (Array.isArray(a) && !a.length);
    const correctKeys = normAns(q.answer);
    const userKeys    = normAns(a);
    const exp = exps[q.id];
    const isLoading = loading === q.id;

    const chipCls = isSk ? 'ch-sk' : isOk ? 'ch-ok' : 'ch-ng';
    const chipLbl = isSk ? 'Skipped' : isOk ? '✓ Correct' : '✗ Wrong';

    return (
      <div className="rcard">
        <div className="rc-top">
          <span className={`rc-chip ${chipCls}`}>{chipLbl}</span>
          {q.domain && <span className="domain-badge">{q.domain}</span>}
        </div>
        <div className="rc-q">{q.question}</div>
        <div className="ropts">
          {q.options.map(opt => {
            const key = getKey(opt);
            const text = opt.replace(/^[A-E][.\)]\s*/i, '');
            const isC = correctKeys.includes(key);
            const isU = userKeys.includes(key);
            const cls = `ropt ${isC ? 'ro-c' : (isU && !isC) ? 'ro-w' : 'ro-n'}`;
            return (
              <div key={key} className={cls}>
                <span className="rk">{key}</span>
                <span>{text}</span>
                {isC  && <span className="rm">✓ Correct</span>}
                {isU && !isC && <span className="rm">← Your answer</span>}
              </div>
            );
          })}
        </div>
        <div className="exp-sep">
          {!exp ? (
            <button className="exp-btn" disabled={!!isLoading} onClick={() => getExp(q)}>
              {isLoading ? '⟳ Loading AI explanation...' : '✦ Get AI Explanation'}
            </button>
          ) : (
            <div className="exp-box">
              <div className="exp-concept">📌 {exp.concept}</div>
              {exp.whyCorrect && <><div className="exp-sh">Why it's correct</div><div className="exp-txt">{exp.whyCorrect}</div></>}
              {exp.whyWrong   && <><div className="exp-sh">Why other options fail</div><div className="exp-txt">{exp.whyWrong}</div></>}
              {exp.dispute && (
                <div className="dispute">
                  <strong>⚠ Potential Answer Error Detected</strong>
                  {exp.disputeReason}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="review">
      <div className="score-card">
        <div className="sc-label">Estimated Scaled Score</div>
        <div className={`sc-num ${passed ? 'sc-pass' : 'sc-fail'}`}>{score}</div>
        <div className={`sc-badge ${passed ? 'badge-p' : 'badge-f'}`}>
          {passed ? '✓ PASSED' : '✗ FAILED'} · {passed ? 'Above' : 'Below'} 720 passing threshold
        </div>
        <div className="sc-stats">
          {[['correct.length', correct.length, '#22c55e', 'Correct'],
            ['wrong.length',   wrong.length,   '#ef4444', 'Wrong'],
            ['skipped.length', skipped.length, '#475569', 'Skipped'],
            ['pct', pct + '%', '#94a3b8', 'Accuracy']].map(([, v, c, l]) => (
            <div className="scs" key={l}><div className="scs-v" style={{ color: c }}>{v}</div><div className="scs-l">{l}</div></div>
          ))}
        </div>
      </div>

      <div className="tabs">
        <button className={`tab${tab === 'all'     ? ' act' : ''}`} onClick={() => setTab('all')}>All Questions</button>
        <button className={`tab${tab === 'correct' ? ' act' : ''}`} onClick={() => setTab('correct')}>Correct <span className="t-cnt tc-ok">{correct.length}</span></button>
        <button className={`tab${tab === 'wrong'   ? ' act' : ''}`} onClick={() => setTab('wrong')}>Wrong <span className="t-cnt tc-ng">{wrong.length}</span></button>
        <button className={`tab${tab === 'skipped' ? ' act' : ''}`} onClick={() => setTab('skipped')}>Skipped <span className="t-cnt tc-sk">{skipped.length}</span></button>
      </div>

      {show.map(q => <Card key={q.id} q={q} />)}

      <div className="review-actions">
        <button className="btn btn-prime" onClick={onRetake}>↺ New Exam Set (same pool)</button>
        <button className="btn btn-ghost" onClick={onNew}>⬆ Load New File</button>
      </div>
    </div>
  );
}

// ── App ────────────────────────────────────────────────────────────────────
export default function App() {
  const [phase, setPhase] = useState('land');
  const [allQ, setAllQ]   = useState([]);
  const [examQ, setExamQ] = useState([]);
  const [idx, setIdx]     = useState(0);
  const [ans, setAns]     = useState({});
  const [flag, setFlag]   = useState(new Set());
  const [secs, setSecs]   = useState(EXAM_S);
  const [confirm, setConfirm] = useState(false);
  const isDemo = useRef(false);

  useEffect(() => {
    const el = document.createElement('style');
    el.id = 'exam-css';
    el.textContent = CSS;
    document.head.appendChild(el);
    return () => el.remove();
  }, []);

  useEffect(() => {
    if (phase !== 'exam') return;
    if (secs <= 0) { setPhase('review'); return; }
    const t = setInterval(() => setSecs(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [phase, secs]);

  const start = (pool, demo) => {
    isDemo.current = demo;
    const q = shuffle(pool).slice(0, demo ? DN : Math.min(SET, pool.length));
    setAllQ(pool); setExamQ(q); setIdx(0); setAns({}); setFlag(new Set());
    setSecs(demo ? DEMO_S : EXAM_S);
    setPhase('exam');
  };

  const answered = Object.entries(ans).filter(([, v]) => Array.isArray(v) ? v.length > 0 : !!v).length;
  const unanswered = examQ.length - answered;

  if (phase === 'land') return <div className="app"><Landing onStart={start} /></div>;

  if (phase === 'exam') return (
    <div className="app">
      <Exam
        questions={examQ} idx={idx} setIdx={setIdx}
        answers={ans} flagged={flag} timeLeft={secs}
        onAns={(id, a) => setAns(p => ({ ...p, [id]: a }))}
        onFlag={id => setFlag(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; })}
        onSubmit={() => setConfirm(true)}
      />
      {confirm && (
        <div className="modal-bg">
          <div className="modal">
            <h3>Submit Exam?</h3>
            <p>This cannot be undone. Check your answers before submitting.</p>
            <div className="modal-stats">
              <div className="ms"><label>Answered</label><span style={{ color: '#f59e0b' }}>{answered}</span></div>
              <div className="ms"><label>Unanswered</label><span style={{ color: '#ef4444' }}>{unanswered}</span></div>
              <div className="ms"><label>Flagged</label><span style={{ color: '#f97316' }}>{flag.size}</span></div>
            </div>
            <div className="modal-btns">
              <button className="btn btn-ghost" onClick={() => setConfirm(false)}>Keep Going</button>
              <button className="btn btn-red" onClick={() => { setConfirm(false); setPhase('review'); }}>Submit Now</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (phase === 'review') return (
    <div className="app">
      <Review
        questions={examQ} answers={ans}
        onRetake={() => start(allQ.length ? allQ : DQ, isDemo.current)}
        onNew={() => setPhase('land')}
      />
    </div>
  );
}
