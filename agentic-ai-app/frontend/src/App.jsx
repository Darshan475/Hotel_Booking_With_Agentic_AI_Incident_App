import { AlertTriangle, ArrowRight, BrainCircuit, Gauge, ServerCog, ShieldCheck, Sparkles, TerminalSquare, Workflow } from 'lucide-react';

const incidents = [
  { id: 'INC-2041', service: 'Hotel Booking API', severity: 'Critical', state: 'Investigating', delta: '+12 min' },
  { id: 'INC-2042', service: 'DynamoDB', severity: 'High', state: 'Mitigated', delta: 'Resolved' },
  { id: 'INC-2043', service: 'Notification Queue', severity: 'Medium', state: 'Watching', delta: '+4 min' }
];

const runbooks = [
  'Check retry budget and dependency latency',
  'Verify recent deployment regression path',
  'Page on-call and confirm blast radius',
  'Failover booking workflow to healthy region'
];

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-8 flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/80 px-5 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-lg font-bold text-white">N</div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-violet-300">NemoGuard</p>
              <h1 className="text-lg font-semibold">Agentic AI Command</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200">Timeline</button>
            <button className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white shadow-glow">Launch investigation</button>
          </div>
        </header>

        <section className="mb-8 grid gap-4 md:grid-cols-4">
          {[
            ['Active incidents', '3', 'Critical path on booking API'],
            ['Runbooks', '18', 'AI-generated recommendations'],
            ['ML confidence', '96%', 'Root cause ranking strong'],
            ['Latency', '92 ms', 'Well within SLA target']
          ].map(([label, value, note]) => (
            <div key={label} className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{label}</p>
              <p className="mt-3 text-3xl font-bold text-white">{value}</p>
              <p className="mt-2 text-sm text-slate-400">{note}</p>
            </div>
          ))}
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-violet-300">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm font-medium uppercase tracking-[0.18em]">Incident queue</span>
              </div>
              <button className="rounded-xl border border-slate-700 px-3 py-2 text-sm text-slate-200">Auto triage</button>
            </div>

            <div className="space-y-3">
              {incidents.map((incident) => (
                <div key={incident.id} className="rounded-2xl border border-slate-800 bg-slate-800/70 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-white">{incident.service}</p>
                      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-slate-400">{incident.id}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="rounded-full bg-red-500/10 px-2 py-1 text-xs text-red-300">{incident.severity}</span>
                      <span className="text-xs text-slate-400">{incident.state}</span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm text-slate-300">
                    <span>Update window</span>
                    <span>{incident.delta}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-6">
            <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5">
              <div className="mb-4 flex items-center gap-2 text-violet-300">
                <BrainCircuit className="h-4 w-4" />
                <span className="text-sm font-medium uppercase tracking-[0.18em]">AI reasoning</span>
              </div>

              <div className="space-y-3 text-sm text-slate-300">
                <div className="rounded-2xl border border-slate-800 bg-slate-800/60 p-3">Hypothesis: booking API timeout caused by downstream DynamoDB throttling.</div>
                <div className="rounded-2xl border border-slate-800 bg-slate-800/60 p-3">Confidence: 96.4% based on pattern correlation and latency anomaly spread.</div>
                <div className="rounded-2xl border border-slate-800 bg-slate-800/60 p-3">Affected services: hotel API, auth, notification worker, DynamoDB</div>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-800 bg-slate-900/90 p-5">
              <div className="mb-3 flex items-center gap-2 text-violet-300">
                <Workflow className="h-4 w-4" />
                <span className="text-sm font-medium uppercase tracking-[0.18em]">Recommended actions</span>
              </div>

              <ul className="space-y-3 text-sm text-slate-300">
                {runbooks.map((item) => (
                  <li key={item} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-800/60 p-3">
                    <ArrowRight className="h-4 w-4 text-violet-300" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>

        <section className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            { icon: ServerCog, title: 'Agent orchestration', text: 'Orchestrates investigation, retrieval, and remediation steps across app and infra layers.' },
            { icon: Gauge, title: 'Observability tie-in', text: 'Correlates traces, logs, metrics, and dependency health into a single timeline.' },
            { icon: ShieldCheck, title: 'Safe automation', text: 'Human approvals remain in place before production-impacting remediation steps.' }
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-white">{title}</h3>
              <p className="text-sm text-slate-300">{text}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-5">
          <div className="mb-4 flex items-center gap-2 text-violet-300">
            <TerminalSquare className="h-4 w-4" />
            <span className="text-sm font-medium uppercase tracking-[0.18em]">Agent session</span>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-sm text-slate-200">
            <p>$ nemoctl investigate --incident INC-2041 --strategy root-cause</p>
            <p className="mt-2 text-violet-300">Analyzing booking latency, dependency anomalies, and deployment timeline...</p>
          </div>
        </section>
      </div>
    </div>
  );
}
