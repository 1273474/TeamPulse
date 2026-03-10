import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import useStore from '../store/useStore';
import api from '../api/axios';

export default function Dashboard() {
    const { user, team } = useStore();
    const navigate = useNavigate();
    const [trends, setTrends] = useState([]);
    const [status, setStatus] = useState(null);

    useEffect(() => {
        if (!user?.teamId) return;
        api.get('/checkins/trends').then(r => {
            const sorted = (r.data.trends || []).reverse().map(t => ({
                name: `W${t.week}`,
                mood: t.belowThreshold ? null : t.avgMood,
                responses: t.totalResponses
            }));
            setTrends(sorted);
        }).catch(() => { });

        api.get('/checkins/status').then(r => setStatus(r.data)).catch(() => { });
    }, [user?.teamId]);

    if (!user?.teamId) {
        return (
            <div>
                <div className="page-header">
                    <h1 className="page-title">Welcome, {user?.name}! 👋</h1>
                    <p className="page-subtitle">You&apos;re not in a team yet. Create or join one to get started.</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-primary btn-lg" onClick={() => navigate('/team')}>
                        👥 Go to Team Page
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Dashboard 📊</h1>
                <p className="page-subtitle">{team?.name} — {team?.members?.length || 0} members</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-label">Response Rate</div>
                    <div className="stat-value">{status?.responseRate || 0}%</div>
                    <div className="stat-change">{status?.totalCheckIns || 0} / {status?.totalMembers || 0} checked in</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">This Week&apos;s Mood</div>
                    <div className="stat-value">
                        {trends.length > 0 && trends[trends.length - 1]?.mood
                            ? trends[trends.length - 1].mood + '/5'
                            : '—'}
                    </div>
                    <div className="stat-change">
                        {trends.length > 0 && trends[trends.length - 1]?.mood
                            ? ['😫', '😟', '😐', '😊', '🤩'][Math.round(trends[trends.length - 1].mood) - 1]
                            : 'No data yet'}
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Team Size</div>
                    <div className="stat-value">{team?.members?.length || 0}</div>
                    <div className="stat-change">active members</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Check-in Frequency</div>
                    <div className="stat-value" style={{ fontSize: '1.4rem' }}>{team?.settings?.checkInFrequency || 'WEEKLY'}</div>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Mood Trend 📈</h2>
                </div>
                {trends.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={trends} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                            <XAxis
                                dataKey="name"
                                stroke="#6b6b80"
                                fontSize={12}
                                tickMargin={10}
                                padding={{ left: 30, right: 30 }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                domain={[1, 5]}
                                stroke="#6b6b80"
                                fontSize={12}
                                tickCount={5}
                                axisLine={false}
                                tickLine={false}
                            />
                            <Tooltip
                                contentStyle={{ background: '#16213e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                labelStyle={{ color: '#e8e8f0' }}
                                cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }}
                            />
                            <Line
                                type="monotone"
                                dataKey="mood"
                                stroke="#6c63ff"
                                strokeWidth={3}
                                dot={{ fill: '#6c63ff', r: 5, strokeWidth: 0 }}
                                activeDot={{ r: 7, fill: '#6c63ff', strokeWidth: 0 }}
                                isAnimationActive={true}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                ) : (
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>
                        No trend data yet. Submit check-ins to see the mood chart! 📊
                    </p>
                )}
            </div>
        </div>
    );
}
