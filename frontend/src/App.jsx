import React, { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './index.css';

// ─── Custom Tooltip ───────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'white',
        border: '1px solid #e2e8f0',
        borderRadius: 8,
        padding: '12px 16px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        fontSize: 12
      }}>
        <p style={{ fontWeight: 700, marginBottom: 8, color: '#0f172a', fontFamily: 'Outfit' }}>{label}</p>
        {payload.map((p, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: p.color }} />
            <span style={{ color: '#64748b' }}>{p.name}:</span>
            <span style={{ fontWeight: 600, color: '#0f172a' }}>{p.value}%</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// ─── Root App ─────────────────────────────────────────────
const App = () => {
  const [view, setView] = useState('dashboard');
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [isPanelOpen, setPanelOpen] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/analytics')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(err => console.error(err));
  }, []);

  if (loading) return <div className="loading">Loading Analytics…</div>;

  const goDetail = (agent) => { setSelectedAgent(agent); setView('detail'); window.scrollTo(0, 0); };
  const goDashboard = () => { setSelectedAgent(null); setView('dashboard'); setPanelOpen(false); window.scrollTo(0, 0); };

  return (
    <div className="app-shell">
      {/* Sticky top nav */}
      <nav className="top-nav">
        <div className="logo">DARWIX.AI</div>
        <ul className="nav-links">
          <li className={view === 'dashboard' ? 'active' : ''} onClick={goDashboard}>Dashboard</li>
          <li>Reports</li>
          <li>Settings</li>
          <li>Team Profile</li>
        </ul>
      </nav>

      {view === 'dashboard'
        ? <Dashboard data={data} onAgentClick={goDetail} />
        : <DetailPage agent={selectedAgent} onBack={goDashboard} onActions={() => setPanelOpen(true)} />
      }

      {isPanelOpen && <ActionPanel agent={selectedAgent} onClose={() => setPanelOpen(false)} />}
    </div>
  );
};

// ─── Dashboard ────────────────────────────────────────────
const Dashboard = ({ data, onAgentClick }) => {
  // Map real backend fields to chart-friendly format
  const trendData = (data.trends || []).map((t, i) => ({
    date: t.date ? t.date.slice(5) : `W${i + 1}`, // show MM-DD only
    Quality: t.quality,
    Conversion: t.conversion,
    Score: t.score,
  }));

  return (
    <div className="page-content">
      {/* Filters */}
      <div className="filter-bar">
        <select><option>Last 30 Days</option><option>Last 7 Days</option><option>Last Quarter</option></select>
        <select><option>All Regions</option><option>North</option><option>South</option><option>West</option></select>
        <select><option>All Agents</option>{data.agents.map(a => <option key={a.id}>{a.name}</option>)}</select>
        <button className="btn-text">↺ Reset</button>
      </div>

      {/* KPI Cards */}
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label">Avg Call Quality</div>
          <div className="kpi-value">{data.kpis.callQuality}</div>
          <div className="kpi-trend">↑ +3.2% vs last period</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Conversion Rate</div>
          <div className="kpi-value">{data.kpis.conversionRate}</div>
          <div className="kpi-trend">↑ +1.1% vs last period</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg Agent Score</div>
          <div className="kpi-value">{data.kpis.agentScore}</div>
          <div className="kpi-trend">↑ +5 pts vs last period</div>
        </div>
      </div>

      {/* Trend Chart */}
      <div className="chart-card">
        <div className="chart-header">
          <div className="chart-title">Performance Trends</div>
          <div className="chart-legend">
            {[['#2563eb', 'Quality'], ['#94a3b8', 'Conversion'], ['#22c55e', 'Score']].map(([c, l]) => (
              <div key={l} className="legend-item">
                <div className="legend-dot" style={{ background: c }} />
                {l}
              </div>
            ))}
          </div>
        </div>
        <div style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickCount={5} unit="%" width={40} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="Quality" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4, fill: '#fff', stroke: '#2563eb', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="Conversion" stroke="#94a3b8" strokeWidth={2} dot={{ r: 3, fill: '#fff', stroke: '#94a3b8', strokeWidth: 2 }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="Score" stroke="#22c55e" strokeWidth={2} dot={{ r: 3, fill: '#fff', stroke: '#22c55e', strokeWidth: 2 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Agent Leaderboard */}
      <div className="section-title" style={{ marginBottom: 16 }}>Agent Performance Leaderboard</div>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Agent</th>
              <th>Call Quality</th>
              <th>Conversion</th>
              <th>Avg Score</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.agents.map(a => (
              <tr key={a.id} onClick={() => onAgentClick(a)}>
                <td><strong>{a.name}</strong></td>
                <td>{a.quality}</td>
                <td>{a.conversion}</td>
                <td>{a.summary?.score ?? '—'}</td>
                <td>
                  <span className={`pill pill-${a.status === 'good' ? 'good' : a.status === 'warning' ? 'warning' : 'danger'}`}>
                    <span className={`pill-dot dot-${a.status === 'good' ? 'good' : a.status === 'warning' ? 'warning' : 'danger'}`} />
                    {a.status === 'good' ? 'Healthy' : a.status === 'warning' ? 'Needs Coaching' : 'Critical'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Actions */}
      <div className="action-row">
        <button className="btn-primary">Generate Team Report</button>
        <button className="btn-outline">Assign Bulk Coaching</button>
      </div>
    </div>
  );
};

// ─── Agent Detail ─────────────────────────────────────────
const DetailPage = ({ agent, onBack, onActions }) => {
  const agentChartData = [
    { name: 'Mon', Quality: 80, Conversion: 30, Score: 75 },
    { name: 'Tue', Quality: 85, Conversion: 25, Score: 70 },
    { name: 'Wed', Quality: 90, Conversion: 40, Score: 85 },
    { name: 'Thu', Quality: 88, Conversion: 35, Score: 82 },
    { name: 'Fri', Quality: 82, Conversion: 28, Score: 72 },
  ];

  return (
    <div className="detail-page">
      <div className="detail-topbar">
        <button className="btn-outline" onClick={onBack}>← Back to Dashboard</button>
        <div className="detail-title">Agent: {agent.name}</div>
        <button className="btn-primary" onClick={onActions}>Actions ⚙</button>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card">
          <div className="summary-card-label">Region</div>
          <div className="summary-card-value">{agent.summary?.region ?? '—'}</div>
        </div>
        <div className="summary-card accented">
          <div className="summary-card-label">AI Score</div>
          <div className="summary-card-value">{agent.summary?.score ?? '—'}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Team Rank</div>
          <div className="summary-card-value">#{agent.summary?.rank ?? '—'}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">System Verdict</div>
          <div className="summary-card-value" style={{ fontSize: 14, color: agent.status === 'good' ? '#16a34a' : '#dc2626' }}>
            {agent.status === 'good' ? 'On Track ✓' : 'Needs Coaching ⚠'}
          </div>
        </div>
      </div>

      {/* Performance Chart */}
      <div className="section-title" style={{ marginBottom: 16 }}>Longitudinal Performance</div>
      <div className="chart-card" style={{ marginBottom: 32 }}>
        <div className="chart-header">
          <div className="chart-title">This Week (Quality / Conversion / Score)</div>
          <div className="chart-legend">
            {[['#2563eb', 'Quality'], ['#94a3b8', 'Conversion'], ['#22c55e', 'Score']].map(([c, l]) => (
              <div key={l} className="legend-item">
                <div className="legend-dot" style={{ background: c }} />
                {l}
              </div>
            ))}
          </div>
        </div>
        <div style={{ height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={agentChartData} margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} unit="%" width={40} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="Quality" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4, fill: '#fff', stroke: '#2563eb', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="Conversion" stroke="#94a3b8" strokeWidth={2} dot={{ r: 3, fill: '#fff', stroke: '#94a3b8', strokeWidth: 2 }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="Score" stroke="#22c55e" strokeWidth={2} dot={{ r: 3, fill: '#fff', stroke: '#22c55e', strokeWidth: 2 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Analysis */}
      <div className="analysis-grid">
        <div className="analysis-card">
          <h4>✓ Strengths</h4>
          <ul>
            {(agent.analysis?.strengths ?? []).map((s, i) => (
              <li key={i}><span>{s}</span><span style={{ color: '#16a34a', fontWeight: 600 }}>★</span></li>
            ))}
          </ul>
        </div>
        <div className="analysis-card">
          <h4>⚠ Development Areas</h4>
          <ul>
            {(agent.analysis?.weaknesses ?? []).map((w, i) => (
              <li key={i}><span>{w}</span><span style={{ color: '#dc2626', fontWeight: 600 }}>!</span></li>
            ))}
          </ul>
        </div>
      </div>

      {/* AI Insights */}
      <div className="insights-card">
        <div className="section-title">GenAI Behavioral Insights</div>
        <ul>
          {(agent.insights ?? []).map((ins, i) => (
            <li key={i}>
              <span style={{ color: '#2563eb', fontWeight: 700 }}>✦</span>
              {ins}
            </li>
          ))}
        </ul>
      </div>

      {/* Call History */}
      <div className="section-title" style={{ marginBottom: 16 }}>Recent Call History</div>
      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>AI Score</th>
              <th>Outcome</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {(agent.activity ?? []).map((a, i) => (
              <tr key={i} style={{ cursor: 'default' }}>
                <td>{a.date}</td>
                <td><strong>{a.score}/100</strong></td>
                <td>{a.outcome}</td>
                <td style={{ color: '#64748b', fontSize: 13 }}>{a.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ─── Action Panel ─────────────────────────────────────────
const ActionPanel = ({ agent, onClose }) => (
  <div className="overlay" onClick={onClose}>
    <div className="panel" onClick={e => e.stopPropagation()}>
      <div className="panel-topbar">
        <div className="panel-title">Actions: {agent.name}</div>
        <button className="btn-icon" onClick={onClose}>✕</button>
      </div>

      {/* Coaching */}
      <div className="panel-section">
        <div className="section-title" style={{ marginBottom: 20 }}>Assign Coaching</div>
        <label className="form-label">Learning Track</label>
        <select className="form-input" style={{ appearance: 'none' }}>
          <option>Advanced Relationship Management</option>
          <option>Objection Handling Mastery</option>
          <option>Closing Techniques</option>
        </select>
        <label className="form-label">Coach Notes</label>
        <textarea className="form-input" rows={4} style={{ resize: 'none' }} placeholder="Add specific coaching instructions…" />
        <button className="btn-full btn-primary">Deploy Coaching Module</button>
      </div>

      {/* Nudge */}
      <div className="panel-section">
        <div className="section-title" style={{ marginBottom: 20 }}>Send Nudge</div>
        <label className="form-label">Template</label>
        <select className="form-input" style={{ appearance: 'none' }}>
          <option>Motivational Boost</option>
          <option>KPI Alignment Reminder</option>
          <option>Training Recap</option>
        </select>
        <div className="nudge-preview">
          "Focus on maintaining your excellent greeting energy through the closing phase. Your next 5 calls should aim to tie product benefits directly to the client's stated ROI goals."
        </div>
        <button className="btn-full btn-primary" style={{ background: '#0f172a' }}>Send Nudge</button>
      </div>

      {/* Report */}
      <div className="panel-section">
        <div className="section-title" style={{ marginBottom: 20 }}>Export Report</div>
        <label className="form-label">Format</label>
        <div className="radio-group">
          <label className="radio-option"><input type="radio" name="fmt" defaultChecked /> PDF Report</label>
          <label className="radio-option"><input type="radio" name="fmt" /> CSV Data</label>
        </div>
        <button className="btn-full btn-outline">Download Performance Package</button>
      </div>
    </div>
  </div>
);

export default App;
