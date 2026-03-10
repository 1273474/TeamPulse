import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import useStore from '../store/useStore';
import api from '../api/axios';

export default function Insights() {
    const { user } = useStore();
    const [summary, setSummary] = useState(null);
    const [alerts, setAlerts] = useState([]);
    const [trends, setTrends] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user?.teamId) return;
        setLoading(true);

        Promise.all([
            api.get('/insights/summary'),
            api.get('/insights/alerts'),
            api.get('/checkins/trends')
        ]).then(([sumRes, alertRes, trendRes]) => {
            setSummary(sumRes.data);
            setAlerts(alertRes.data.alerts || []);
            const sorted = (trendRes.data.trends || []).reverse().map(t => ({
                name: `W${t.week}`,
                responses: t.totalResponses,
                avgMood: t.belowThreshold ? 0 : t.avgMood
            }));
            setTrends(sorted);
        }).catch(() => { }).finally(() => setLoading(false));
    }, [user?.teamId]);

    if (user?.role !== 'MANAGER' && user?.role !== 'ADMIN') {
        return (
            <div style={{ textAlign: 'center', paddingTop: '4rem' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔒</div>
                <h1 className="page-title">Manager Access Only</h1>
                <p className="page-subtitle">Insights are available to team managers and admins.</p>
            </div>
        );
    }

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading insights...</div>;
    }

    const getScoreColor = (score) => {
        if (score >= 80) return 'var(--success)';
        if (score >= 60) return 'var(--warning)';
        return 'var(--danger)';
    };

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Manager Insights 🧠</h1>
                <p className="page-subtitle">Team health analytics — only visible to managers</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Health Score</div>
                    <div className="stat-value" style={{ color: getScoreColor(summary?.healthScore || 0) }}>
                        {summary?.healthScore || 0}
                    </div>
                    <div className="stat-change">out of 100</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Avg Mood</div>
                    <div className="stat-value">{summary?.currentWeek?.avgMood || '—'}</div>
                    <div className={`stat-change ${summary?.comparison?.trend?.toLowerCase()}`}>
                        {summary?.comparison?.trend === 'UP' ? '📈' : summary?.comparison?.trend === 'DOWN' ? '📉' : '➡️'}
                        {' '}{summary?.comparison?.moodChange > 0 ? '+' : ''}{summary?.comparison?.moodChange || 0}% vs last week
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Response Rate</div>
                    <div className="stat-value">{summary?.currentWeek?.responseRate || 0}%</div>
                    <div className="stat-change">{summary?.currentWeek?.responses || 0} / {summary?.teamSize || 0}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Kudos This Week</div>
                    <div className="stat-value" style={{ color: 'var(--accent)' }}>{summary?.kudosThisWeek || 0}</div>
                    <div className="stat-change">appreciation posts</div>
                </div>
            </div>

            {alerts.length > 0 && (
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <h3 className="card-title" style={{ marginBottom: '1rem' }}>⚡ Active Alerts</h3>
                    {alerts.map((a, i) => (
                        <div key={i} className={`insight-alert ${a.severity}`}>
                            {a.message}
                        </div>
                    ))}
                </div>
            )}

            <div className="card">
                <h3 className="card-title" style={{ marginBottom: '1rem' }}>Response Distribution</h3>
                {trends.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={trends}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="name" stroke="#6b6b80" fontSize={12} />
                            <YAxis stroke="#6b6b80" fontSize={12} />
                            <Tooltip
                                contentStyle={{ background: '#16213e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                            />
                            <Bar dataKey="responses" fill="#6c63ff" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No data yet</p>
                )}
            </div>
        </div>
    );
}
