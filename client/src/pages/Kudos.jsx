import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import useStore from '../store/useStore';
import api from '../api/axios';

export default function Kudos() {
    const { user, team } = useStore();
    const navigate = useNavigate();
    const [feed, setFeed] = useState([]);
    const [toUserId, setToUserId] = useState('');
    const [message, setMessage] = useState('');
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (!user?.teamId) return;

        api.get('/kudos').then(r => setFeed(r.data.kudos || [])).catch(() => { });

        const socket = io('http://localhost:3000');
        socket.emit('join-team', user.teamId);

        socket.on('new-kudos', (kudos) => {
            setFeed(prev => [kudos, ...prev]);
        });

        return () => socket.disconnect();
    }, [user?.teamId]);

    if (!user?.teamId) {
        return (
            <div>
                <div className="page-header">
                    <h1 className="page-title">Kudos 🎉</h1>
                    <p className="page-subtitle">Join a team first.</p>
                </div>
                <button className="btn btn-primary" onClick={() => navigate('/team')}>👥 Go to Team Page</button>
            </div>
        );
    }

    const handleSend = async (e) => {
        e.preventDefault();
        if (!toUserId || !message.trim()) { setError('Select a teammate and write a message'); return; }
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            const { data } = await api.post('/kudos', { toUserId, message, isAnonymous });
            setSuccess(data.message);
            setMessage('');
            setToUserId('');
            setIsAnonymous(false);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to send kudos');
        }
        setLoading(false);
    };

    const teammates = (team?.members || []).filter(m => m._id !== user._id);

    const timeAgo = (date) => {
        const mins = Math.floor((Date.now() - new Date(date)) / 60000);
        if (mins < 1) return 'just now';
        if (mins < 60) return `${mins}m ago`;
        if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
        return `${Math.floor(mins / 1440)}d ago`;
    };

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Kudos Board 🎉</h1>
                <p className="page-subtitle">Celebrate your teammates! New kudos appear in real-time.</p>
            </div>

            <div className="grid-2">
                <div>
                    <div className="card" style={{ marginBottom: '1.5rem' }}>
                        <h3 className="card-title" style={{ marginBottom: '1rem' }}>Send Kudos ✨</h3>

                        {error && <div className="alert alert-error">⚠️ {error}</div>}
                        {success && <div className="alert alert-success">🎉 {success}</div>}

                        <form onSubmit={handleSend}>
                            <div className="form-group">
                                <label className="form-label">To</label>
                                <select className="form-input" value={toUserId} onChange={e => setToUserId(e.target.value)}>
                                    <option value="">Select teammate...</option>
                                    {teammates.map(m => (
                                        <option key={m._id} value={m._id}>{m.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Message</label>
                                <textarea className="form-input" placeholder="What did they do great?"
                                    value={message} onChange={e => setMessage(e.target.value)} maxLength={300} />
                            </div>
                            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <input type="checkbox" id="anon" checked={isAnonymous}
                                    onChange={e => setIsAnonymous(e.target.checked)} />
                                <label htmlFor="anon" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                    Send anonymously 🔒
                                </label>
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                                {loading ? 'Sending...' : '💜 Send Kudos'}
                            </button>
                        </form>
                    </div>
                </div>

                <div>
                    <h3 className="card-title" style={{ marginBottom: '1rem' }}>Live Feed 🔴</h3>
                    {feed.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                            <p style={{ color: 'var(--text-muted)' }}>No kudos yet. Be the first to appreciate someone! 💜</p>
                        </div>
                    ) : (
                        feed.map(k => (
                            <div key={k._id} className="kudos-card">
                                <div className="kudos-header">
                                    <span className="kudos-from">
                                        {k.isAnonymous ? '🔒 Anonymous' : k.from} → <span className="kudos-to">{k.to}</span>
                                    </span>
                                </div>
                                <p className="kudos-message">&quot;{k.message}&quot;</p>
                                <div className="kudos-time">{timeAgo(k.createdAt)}</div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
