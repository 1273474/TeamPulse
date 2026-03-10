import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import api from '../api/axios';

const MOODS = [
    { value: 1, emoji: '😫', label: 'Struggling' },
    { value: 2, emoji: '😟', label: 'Not great' },
    { value: 3, emoji: '😐', label: 'Okay' },
    { value: 4, emoji: '😊', label: 'Good' },
    { value: 5, emoji: '🤩', label: 'Thriving' }
];

export default function CheckIn() {
    const { user } = useStore();
    const navigate = useNavigate();
    const [mood, setMood] = useState(null);
    const [goingWell, setGoingWell] = useState('');
    const [blockers, setBlockers] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    if (!user?.teamId) {
        return (
            <div>
                <div className="page-header">
                    <h1 className="page-title">Check-in ✍️</h1>
                    <p className="page-subtitle">Join a team first to submit check-ins.</p>
                </div>
                <button className="btn btn-primary" onClick={() => navigate('/team')}>👥 Go to Team Page</button>
            </div>
        );
    }

    if (submitted) {
        return (
            <div style={{ textAlign: 'center', paddingTop: '4rem' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
                <h1 className="page-title">Check-in Submitted!</h1>
                <p className="page-subtitle" style={{ marginBottom: '2rem' }}>
                    Your response is completely anonymous. No one can trace it back to you.
                </p>
                <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                    Go to Dashboard
                </button>
            </div>
        );
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!mood) { setError('Please select your mood'); return; }
        setLoading(true);
        setError('');
        try {
            await api.post('/checkins', { mood, goingWell: goingWell || undefined, blockers: blockers || undefined });
            setSubmitted(true);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit');
        }
        setLoading(false);
    };

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">How are you feeling? ✍️</h1>
                <p className="page-subtitle">Your response is 100% anonymous — no one will know it&apos;s you.</p>
            </div>

            {error && <div className="alert alert-error">⚠️ {error}</div>}

            <form onSubmit={handleSubmit}>
                <div className="card" style={{ marginBottom: '1.5rem' }}>
                    <h3 className="card-title" style={{ textAlign: 'center', marginBottom: '1rem' }}>Select your mood</h3>
                    <div className="mood-picker">
                        {MOODS.map(m => (
                            <div key={m.value} style={{ textAlign: 'center' }}>
                                <button type="button"
                                    className={`mood-btn ${mood === m.value ? 'selected' : ''}`}
                                    onClick={() => setMood(m.value)}>
                                    {m.emoji}
                                </button>
                                <div className="mood-label">{m.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid-2">
                    <div className="card">
                        <div className="form-group">
                            <label className="form-label">What&apos;s going well? 🌟</label>
                            <textarea className="form-input" placeholder="Share something positive (optional)"
                                value={goingWell} onChange={e => setGoingWell(e.target.value)} />
                        </div>
                    </div>
                    <div className="card">
                        <div className="form-group">
                            <label className="form-label">Any blockers? 🚧</label>
                            <textarea className="form-input" placeholder="What&apos;s holding you back? (optional)"
                                value={blockers} onChange={e => setBlockers(e.target.value)} />
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                    <button type="submit" className="btn btn-primary btn-lg" disabled={loading || !mood}>
                        {loading ? 'Submitting...' : '🔒 Submit Anonymously'}
                    </button>
                </div>
            </form>
        </div>
    );
}
