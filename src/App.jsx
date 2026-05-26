import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { supabase, tableConfigs } from './supabase';

const pages = [
  { title: 'Home Summary', path: '/' },
  { title: 'Dashboard', path: '/dashboard' },
  { title: 'Weekly Briefing', path: '/weekly-briefing' },
  { title: 'Data Check', path: '/data-check' },
  { title: 'Reconciliation Review', path: '/reconciliation-review' },
  { title: 'Open Quote Follow-Up', path: '/open-quote-follow-up' },
  { title: 'Referral Campaigns', path: '/referral-campaigns' },
  { title: 'Marketing ROI', path: '/marketing-roi' },
  { title: 'Salesman Scorecards', path: '/salesman-scorecards' },
  { title: 'Test Mode', path: '/test-mode' }
];

const pageTableMap = {
  'Home Summary': tableConfigs.map((t) => t.key),
  Dashboard: tableConfigs.map((t) => t.key),
  'Weekly Briefing': ['rlm_leads', 'bms_jobs', 'manual_matches', 'follow_up_notes'],
  'Data Check': ['rlm_leads', 'bms_jobs', 'imports', 'manual_matches'],
  'Reconciliation Review': ['rlm_leads', 'bms_jobs', 'manual_matches'],
  'Open Quote Follow-Up': ['follow_up_notes', 'rlm_leads'],
  'Referral Campaigns': ['referral_tracking', 'marketing_spend', 'rlm_leads'],
  'Marketing ROI': ['marketing_spend', 'bms_jobs', 'referral_tracking'],
  'Salesman Scorecards': ['bms_jobs', 'rlm_leads', 'manual_matches'],
  'Test Mode': tableConfigs.map((t) => t.key)
};

function useTableData() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const next = {};
      for (const table of tableConfigs) {
        const countRes = await supabase.from(table.key).select('*', { count: 'exact', head: true });
        const rowsRes = await supabase.from(table.key).select('*').limit(5);

        if (countRes.error || rowsRes.error) {
          setError(`${table.key}: ${(countRes.error || rowsRes.error).message}`);
          setLoading(false);
          return;
        }

        next[table.key] = {
          count: countRes.count ?? 0,
          rows: rowsRes.data ?? []
        };
      }
      setData(next);
      setError('');
      setLoading(false);
    };

    load();
  }, []);

  return { data, loading, error };
}

function StatCards({ data, tableKeys }) {
  return (
    <div className="stats-grid">
      {tableKeys.map((key) => {
        const table = tableConfigs.find((t) => t.key === key);
        return (
          <article key={key} className="card compact">
            <h3>{table?.label ?? key}</h3>
            <p className="count">{data[key]?.count ?? 0} records</p>
          </article>
        );
      })}
    </div>
  );
}

function DataPanel({ data, tableKeys }) {
  return (
    <div className="grid">
      {tableKeys.map((key) => {
        const table = tableConfigs.find((t) => t.key === key);
        return (
          <article key={key} className="card">
            <h3>{table?.label ?? key}</h3>
            <p className="count">{data[key]?.count ?? 0} records</p>
            <div className="code">{JSON.stringify(data[key]?.rows ?? [], null, 2)}</div>
          </article>
        );
      })}
    </div>
  );
}

function Page({ title, data, loading, error }) {
  const tableKeys = pageTableMap[title] ?? [];

  const summary = useMemo(() => {
    const total = tableKeys.reduce((sum, key) => sum + (data[key]?.count || 0), 0);
    return `${total} rows currently loaded from ${tableKeys.length} live tables.`;
  }, [data, tableKeys]);

  return (
    <section>
      <h1>{title}</h1>
      <p className="subtitle">Connected to Supabase project: ggjyiukugalhaktevgbi</p>
      {loading ? <p>Loading real Supabase data…</p> : <p>{summary}</p>}
      {error && <p className="error">Error: {error}</p>}
      {!loading && !error && (
        <>
          <StatCards data={data} tableKeys={tableKeys} />
          <DataPanel data={data} tableKeys={tableKeys} />
        </>
      )}
    </section>
  );
}

export default function App() {
  const location = useLocation();
  const { data, loading, error } = useTableData();

  return (
    <div className="app">
      <aside>
        <h2>Wally’s Command Center</h2>
        <nav>
          {pages.map((page) => (
            <Link key={page.title} to={page.path} className={location.pathname === page.path ? 'active' : ''}>
              {page.title}
            </Link>
          ))}
        </nav>
      </aside>
      <main>
        <Routes>
          {pages.map((page) => (
            <Route key={page.path} path={page.path} element={<Page title={page.title} data={data} loading={loading} error={error} />} />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
