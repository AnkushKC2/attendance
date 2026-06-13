import React, { useState, useEffect } from 'react';

import { ATT_API, HR_API } from './config.js';

const COLORS = {
  bg: '#1C1F26',
  panel: '#262B35',
  panel2: '#2F3542',
  ink: '#F4F1EA',
  sub: '#9AA3B2',
  amber: '#E8A23D',
  green: '#5FA776',
  red: '#D9694F',
  line: '#3A4150',
};

const FORM_LABELS = {
  LEAVE_APPLICATION: { name: 'Leave Application', doc: 'ATS-515' },
  UNPLANNED_LEAVE:   { name: 'Unplanned Leave Justification', doc: 'ATS-516' },
  LATE_WAIVER:       { name: 'Late Arrival Waiver', doc: 'ATS-517' },
  EARLY_DEPARTURE:   { name: 'Early Departure Request', doc: 'ATS-518' },
};

function StampBadge({ status }) {
  const colorMap = { PENDING: COLORS.amber, APPROVED: COLORS.green, REJECTED: COLORS.red };
  const c = colorMap[status] || COLORS.sub;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      border: `2px solid ${c}`, color: c, borderRadius: 4,
      padding: '3px 10px', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      fontSize: 11, letterSpacing: '0.12em', fontWeight: 700,
      transform: 'rotate(-2deg)', textTransform: 'uppercase',
    }}>
      {status}
    </span>
  );
}

function PunchHoles() {
  return (
    <div style={{ display: 'flex', gap: 10, padding: '0 4px' }}>
      {Array.from({ length: 14 }).map((_, i) => (
        <div key={i} style={{
          width: 8, height: 8, borderRadius: '50%',
          background: COLORS.bg, border: `1px solid ${COLORS.line}`,
        }} />
      ))}
    </div>
  );
}

function Card({ children, style }) {
  return (
    <div style={{
      background: COLORS.panel, border: `1px solid ${COLORS.line}`,
      borderRadius: 10, overflow: 'hidden', ...style,
    }}>
      {children}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: COLORS.sub }}>
      {label}
      {children}
    </label>
  );
}

const inputStyle = {
  background: COLORS.bg, border: `1px solid ${COLORS.line}`, borderRadius: 6,
  color: COLORS.ink, padding: '9px 10px', fontSize: 14, fontFamily: 'inherit',
  outline: 'none',
};

const btnPrimary = {
  background: COLORS.amber, color: '#1C1F26', border: 'none',
  borderRadius: 6, padding: '10px 18px', fontWeight: 700, fontSize: 13,
  letterSpacing: '0.04em', cursor: 'pointer', textTransform: 'uppercase',
};

const btnGhost = {
  background: 'transparent', color: COLORS.ink, border: `1px solid ${COLORS.line}`,
  borderRadius: 6, padding: '8px 14px', fontWeight: 600, fontSize: 13,
  cursor: 'pointer',
};

// ─────────────────────────────────────────────
// LOGIN SCREEN
// ─────────────────────────────────────────────
function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${HR_API}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        onLogin({ username, role: data.role, employee_id: data.employee_id });
      } else {
        setError(data.error || 'Invalid credentials');
      }
    } catch (err) {
      setError('Could not reach server');
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh', background: COLORS.bg, color: COLORS.ink,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Georgia', 'Times New Roman', serif",
    }}>
      <Card style={{ width: 360 }}>
        <div style={{ padding: '20px 24px 12px' }}>
          <PunchHoles />
        </div>
        <div style={{ padding: '0 28px 28px' }}>
          <div style={{ fontSize: 11, letterSpacing: '0.25em', color: COLORS.amber, textTransform: 'uppercase', marginBottom: 6 }}>
            Time &amp; Attendance
          </div>
          <h1 style={{ fontSize: 28, margin: '0 0 24px', fontWeight: 400 }}>Clock In to Console</h1>
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Field label="Username">
              <input style={inputStyle} value={username} onChange={e => setUsername(e.target.value)} required />
            </Field>
            <Field label="Password">
              <input type="password" style={inputStyle} value={password} onChange={e => setPassword(e.target.value)} required />
            </Field>
            {error && <div style={{ color: COLORS.red, fontSize: 13, fontFamily: 'sans-serif' }}>{error}</div>}
            <button type="submit" style={{ ...btnPrimary, marginTop: 8 }} disabled={loading}>
              {loading ? 'Checking…' : 'Sign in'}
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────
// SHELL (header + nav)
// ─────────────────────────────────────────────
function Shell({ user, onLogout, tab, setTab, tabs, children }) {
  return (
    <div style={{ minHeight: '100vh', background: COLORS.bg, color: COLORS.ink, fontFamily: "Georgia, 'Times New Roman', serif" }}>
      <div style={{ borderBottom: `1px solid ${COLORS.line}`, padding: '18px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 11, letterSpacing: '0.25em', color: COLORS.amber, textTransform: 'uppercase' }}>
            Time &amp; Attendance
          </div>
          <div style={{ fontSize: 22 }}>
            {user.role === 'admin' ? 'Admin Console' : `Employee #${user.employee_id || '—'}`}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: 13, color: COLORS.sub, fontFamily: 'ui-monospace, monospace' }}>{user.username}</span>
          <button style={btnGhost} onClick={onLogout}>Sign out</button>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 6, padding: '14px 28px 0', borderBottom: `1px solid ${COLORS.line}` }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{
              background: 'transparent', border: 'none', color: tab === t.key ? COLORS.amber : COLORS.sub,
              borderBottom: tab === t.key ? `2px solid ${COLORS.amber}` : '2px solid transparent',
              padding: '8px 4px', marginBottom: -1, fontSize: 13, letterSpacing: '0.06em',
              textTransform: 'uppercase', fontWeight: 700, cursor: 'pointer', fontFamily: 'sans-serif',
            }}>
            {t.label}
          </button>
        ))}
      </div>
      <div style={{ padding: 28, maxWidth: 980, margin: '0 auto', fontFamily: 'sans-serif' }}>
        {children}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ATTENDANCE VIEW (employee + admin-with-id-input)
// ─────────────────────────────────────────────
function AttendanceView({ defaultEmpId, allowEmpInput }) {
  const now = new Date();
  const [empId, setEmpId] = useState(defaultEmpId || '');
  const [month, setMonth] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    if (!empId) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${ATT_API}/attendance?user_id=${encodeURIComponent(empId)}&month=${month}`);
      const json = await res.json();
      setData(json.attendance || {});
    } catch (e) {
      setError('Could not load attendance');
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); /* eslint-disable-next-line */ }, [empId, month]);

  const days = (data && data.days) || {};
  const dayKeys = Object.keys(days).sort();

  return (
    <div>
      <div style={{ display: 'flex', gap: 14, alignItems: 'end', marginBottom: 20, flexWrap: 'wrap' }}>
        {allowEmpInput && (
          <Field label="Employee ID">
            <input style={{ ...inputStyle, width: 120 }} value={empId} onChange={e => setEmpId(e.target.value)} placeholder="e.g. 11" />
          </Field>
        )}
        <Field label="Month">
          <input type="month" style={{ ...inputStyle, width: 160 }} value={month} onChange={e => setMonth(e.target.value)} />
        </Field>
        <button style={btnPrimary} onClick={fetchData}>Refresh</button>
      </div>

      {loading && <div style={{ color: COLORS.sub }}>Loading…</div>}
      {error && <div style={{ color: COLORS.red }}>{error}</div>}

      {!loading && dayKeys.length === 0 && (
        <Card style={{ padding: 24, color: COLORS.sub, textAlign: 'center' }}>
          No punches recorded for this month.
        </Card>
      )}

      {dayKeys.length > 0 && (
        <Card>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: COLORS.panel2, textAlign: 'left' }}>
                <th style={{ padding: '10px 16px', fontWeight: 700, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: COLORS.sub }}>Date</th>
                <th style={{ padding: '10px 16px', fontWeight: 700, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: COLORS.sub }}>First Punch</th>
                <th style={{ padding: '10px 16px', fontWeight: 700, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: COLORS.sub }}>Last Punch</th>
              </tr>
            </thead>
            <tbody>
              {dayKeys.map((d, i) => (
                <tr key={d} style={{ borderTop: `1px solid ${COLORS.line}`, background: i % 2 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                  <td style={{ padding: '10px 16px', fontFamily: 'ui-monospace, monospace' }}>{d}</td>
                  <td style={{ padding: '10px 16px', fontFamily: 'ui-monospace, monospace', color: COLORS.green }}>{days[d].first_punch}</td>
                  <td style={{ padding: '10px 16px', fontFamily: 'ui-monospace, monospace', color: COLORS.amber }}>{days[d].last_punch}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// SUBMIT FORM (employee side)
// ─────────────────────────────────────────────
function SubmitForm({ employeeId }) {
  const [formType, setFormType] = useState('LEAVE_APPLICATION');
  const [employeeName, setEmployeeName] = useState('');
  const [reason, setReason] = useState('');
  const [date, setDate] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [totalDays, setTotalDays] = useState('');
  const [msg, setMsg] = useState('');

  const routeMap = {
    LEAVE_APPLICATION: '/leave-application',
    UNPLANNED_LEAVE: '/unplanned-leave',
    LATE_WAIVER: '/late-waiver',
    EARLY_DEPARTURE: '/early-departure',
  };

  const isRange = formType === 'LEAVE_APPLICATION' || formType === 'UNPLANNED_LEAVE';

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    const body = { employee_id: employeeId, employee_name: employeeName, reason };
    if (isRange) {
      body.from_date = fromDate;
      body.to_date = toDate;
      body.total_days = totalDays;
    } else {
      body.date = date;
    }
    try {
      const res = await fetch(`${HR_API}${routeMap[formType]}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg('Submitted. Awaiting approval.');
        setReason(''); setDate(''); setFromDate(''); setToDate(''); setTotalDays('');
      } else {
        setMsg(data.error || 'Submission failed');
      }
    } catch (err) {
      setMsg('Could not reach server');
    }
  };

  return (
    <Card style={{ padding: 24, maxWidth: 520 }}>
      <div style={{ fontSize: 11, letterSpacing: '0.2em', color: COLORS.amber, textTransform: 'uppercase', marginBottom: 4 }}>
        {FORM_LABELS[formType].doc}
      </div>
      <h2 style={{ margin: '0 0 18px', fontWeight: 400, fontFamily: 'Georgia, serif', fontSize: 22 }}>
        {FORM_LABELS[formType].name}
      </h2>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Field label="Form type">
          <select style={inputStyle} value={formType} onChange={e => setFormType(e.target.value)}>
            {Object.entries(FORM_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{v.doc} — {v.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Your name">
          <input style={inputStyle} value={employeeName} onChange={e => setEmployeeName(e.target.value)} required />
        </Field>

        {isRange ? (
          <div style={{ display: 'flex', gap: 12 }}>
            <Field label="From date">
              <input type="date" style={inputStyle} value={fromDate} onChange={e => setFromDate(e.target.value)} required />
            </Field>
            <Field label="To date">
              <input type="date" style={inputStyle} value={toDate} onChange={e => setToDate(e.target.value)} required />
            </Field>
            <Field label="Total days">
              <input type="number" style={{ ...inputStyle, width: 90 }} value={totalDays} onChange={e => setTotalDays(e.target.value)} required />
            </Field>
          </div>
        ) : (
          <Field label="Date">
            <input type="date" style={inputStyle} value={date} onChange={e => setDate(e.target.value)} required />
          </Field>
        )}

        <Field label="Reason">
          <textarea style={{ ...inputStyle, minHeight: 90, resize: 'vertical' }} value={reason} onChange={e => setReason(e.target.value)} required />
        </Field>

        {msg && <div style={{ color: msg.startsWith('Submitted') ? COLORS.green : COLORS.red, fontSize: 13 }}>{msg}</div>}

        <button type="submit" style={btnPrimary}>Submit for approval</button>
      </form>
    </Card>
  );
}

// ─────────────────────────────────────────────
// MY REQUESTS (employee view of own submissions)
// ─────────────────────────────────────────────
function MyRequests({ employeeId }) {
  const [forms, setForms] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const result = {};
    for (const type of Object.keys(FORM_LABELS)) {
      const route = '/' + type.toLowerCase().replace(/_/g, '-');
      try {
        const res = await fetch(`${HR_API}${route}?employee_id=${employeeId}`);
        const data = await res.json();
        result[type] = data.forms || [];
      } catch (e) {
        result[type] = [];
      }
    }
    setForms(result);
    setLoading(false);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [employeeId]);

  const all = Object.entries(forms).flatMap(([type, items]) => items.map(i => ({ ...i, _type: type })))
    .sort((a, b) => (b.submitted_at || '').localeCompare(a.submitted_at || ''));

  if (loading) return <div style={{ color: COLORS.sub }}>Loading…</div>;
  if (all.length === 0) return <Card style={{ padding: 24, color: COLORS.sub, textAlign: 'center' }}>No requests submitted yet.</Card>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {all.map(item => (
        <Card key={item.sk} style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: '0.15em', color: COLORS.amber, textTransform: 'uppercase' }}>
              {FORM_LABELS[item._type].doc} — {FORM_LABELS[item._type].name}
            </div>
            <div style={{ marginTop: 4, fontSize: 14 }}>
              {item.date ? `Date: ${item.date}` : `${item.from_date} → ${item.to_date} (${item.total_days} days)`}
            </div>
            <div style={{ marginTop: 4, fontSize: 13, color: COLORS.sub }}>{item.reason}</div>
          </div>
          <StampBadge status={item.status} />
        </Card>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────
// ADMIN APPROVALS
// ─────────────────────────────────────────────
function Approvals() {
  const [formType, setFormType] = useState('LEAVE_APPLICATION');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const route = '/' + formType.toLowerCase().replace(/_/g, '-');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${HR_API}${route}`);
      const data = await res.json();
      setItems((data.forms || []).sort((a, b) => (b.submitted_at || '').localeCompare(a.submitted_at || '')));
    } catch (e) {
      setItems([]);
    }
    setLoading(false);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [formType]);

  const act = async (item, status) => {
    await fetch(`${HR_API}${route}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ employee_id: item.employee_id, sk: item.sk, status, approved_by: 'Admin' }),
    });
    load();
  };

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
        {Object.entries(FORM_LABELS).map(([k, v]) => (
          <button key={k} onClick={() => setFormType(k)}
            style={{
              ...btnGhost,
              borderColor: formType === k ? COLORS.amber : COLORS.line,
              color: formType === k ? COLORS.amber : COLORS.ink,
            }}>
            {v.doc}
          </button>
        ))}
      </div>

      {loading && <div style={{ color: COLORS.sub }}>Loading…</div>}
      {!loading && items.length === 0 && (
        <Card style={{ padding: 24, color: COLORS.sub, textAlign: 'center' }}>No {FORM_LABELS[formType].name.toLowerCase()} requests.</Card>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map(item => (
          <Card key={item.sk} style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 13, color: COLORS.sub }}>
                  Employee <span style={{ color: COLORS.ink, fontFamily: 'ui-monospace, monospace' }}>#{item.employee_id}</span> — {item.employee_name}
                </div>
                <div style={{ marginTop: 4, fontSize: 14 }}>
                  {item.date ? `Date: ${item.date}` : `${item.from_date} → ${item.to_date} (${item.total_days} days)`}
                </div>
                <div style={{ marginTop: 4, fontSize: 13, color: COLORS.sub, maxWidth: 480 }}>{item.reason}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
                <StampBadge status={item.status} />
                {item.status === 'PENDING' && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button style={{ ...btnGhost, borderColor: COLORS.green, color: COLORS.green }} onClick={() => act(item, 'APPROVED')}>Approve</button>
                    <button style={{ ...btnGhost, borderColor: COLORS.red, color: COLORS.red }} onClick={() => act(item, 'REJECTED')}>Reject</button>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// ADMIN USER MANAGEMENT
// ─────────────────────────────────────────────
function UserManagement() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [employeeId, setEmployeeId] = useState('');
  const [msg, setMsg] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const res = await fetch(`${HR_API}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role, employee_id: employeeId }),
      });
      const data = await res.json();
      setMsg(res.ok ? 'Account created.' : (data.error || 'Failed'));
      if (res.ok) { setUsername(''); setPassword(''); setEmployeeId(''); }
    } catch (e) {
      setMsg('Could not reach server');
    }
  };

  return (
    <Card style={{ padding: 24, maxWidth: 440 }}>
      <h2 style={{ margin: '0 0 18px', fontWeight: 400, fontFamily: 'Georgia, serif', fontSize: 22 }}>Create login</h2>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Field label="Username">
          <input style={inputStyle} value={username} onChange={e => setUsername(e.target.value)} required />
        </Field>
        <Field label="Password">
          <input style={inputStyle} value={password} onChange={e => setPassword(e.target.value)} required />
        </Field>
        <Field label="Role">
          <select style={inputStyle} value={role} onChange={e => setRole(e.target.value)}>
            <option value="employee">Employee</option>
            <option value="admin">Admin</option>
          </select>
        </Field>
        {role === 'employee' && (
          <Field label="Employee ID (machine user ID)">
            <input style={inputStyle} value={employeeId} onChange={e => setEmployeeId(e.target.value)} placeholder="e.g. 11" required />
          </Field>
        )}
        {msg && <div style={{ color: msg.startsWith('Account') ? COLORS.green : COLORS.red, fontSize: 13 }}>{msg}</div>}
        <button type="submit" style={btnPrimary}>Create account</button>
      </form>
    </Card>
  );
}

// ─────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('att_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [tab, setTab] = useState('attendance');

  const handleLogin = (u) => {
    setUser(u);
    setTab('attendance');
    localStorage.setItem('att_user', JSON.stringify(u));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('att_user');
  };

  if (!user) return <Login onLogin={handleLogin} />;

  const employeeTabs = [
    { key: 'attendance', label: 'Attendance' },
    { key: 'submit', label: 'Submit Request' },
    { key: 'requests', label: 'My Requests' },
  ];
  const adminTabs = [
    { key: 'attendance', label: 'Attendance' },
    { key: 'approvals', label: 'Approvals' },
    { key: 'users', label: 'Users' },
  ];

  const tabs = user.role === 'admin' ? adminTabs : employeeTabs;

  return (
    <Shell user={user} onLogout={handleLogout} tab={tab} setTab={setTab} tabs={tabs}>
      {tab === 'attendance' && (
        <AttendanceView defaultEmpId={user.role === 'admin' ? '' : user.employee_id} allowEmpInput={user.role === 'admin'} />
      )}
      {tab === 'submit' && <SubmitForm employeeId={user.employee_id} />}
      {tab === 'requests' && <MyRequests employeeId={user.employee_id} />}
      {tab === 'approvals' && <Approvals />}
      {tab === 'users' && <UserManagement />}
    </Shell>
  );
}
