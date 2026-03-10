import { useState } from 'react';
import useStore from '../store/useStore';

export default function Team() {
    const { user, team, createTeam, joinTeam, loading, error, clearError } = useStore();
    const [teamName, setTeamName] = useState('');
    const [inviteCode, setInviteCode] = useState('');
    const [copied, setCopied] = useState(false);
    const [mode, setMode] = useState(null);

    const handleCreate = async (e) => {
        e.preventDefault();
        clearError();
        try {
            await createTeam(teamName);
            setTeamName('');
            setMode(null);
        } catch (err) {
            console.error('Create team error', err);
        }
    };

    const handleJoin = async (e) => {
        e.preventDefault();
        clearError();
        try {
            await joinTeam(inviteCode);
            setInviteCode('');
            setMode(null);
        } catch (err) {
            console.error('Join team error', err);
        }
    };

    const copyCode = () => {
        navigator.clipboard.writeText(team?.inviteCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!user?.teamId) {
        return (
            <div>
                <div className="page-header">
                    <h1 className="page-title">Join or Create a Team 👥</h1>
                    <p className="page-subtitle">Teams are where the magic happens.</p>
                </div>

                {error && <div className="alert alert-error">⚠️ {error}</div>}

                {!mode && (
                    <div className="team-actions">
                        <button className="btn btn-primary btn-lg" onClick={() => setMode('create')}>
                            ➕ Create a Team
                        </button>
                        <button className="btn btn-secondary btn-lg" onClick={() => setMode('join')}>
                            🔗 Join with Code
                        </button>
                    </div>
                )}

                {mode === 'create' && (
                    <div className="card" style={{ maxWidth: '500px' }}>
                        <h3 className="card-title" style={{ marginBottom: '1rem' }}>Create a New Team</h3>
                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label className="form-label">Team Name</label>
                                <input type="text" className="form-input" placeholder="e.g. Backend Warriors"
                                    value={teamName} onChange={e => setTeamName(e.target.value)} required />
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <button type="submit" className="btn btn-primary" disabled={loading}>
                                    {loading ? 'Creating...' : '🚀 Create Team'}
                                </button>
                                <button type="button" className="btn btn-secondary" onClick={() => { setMode(null); clearError(); }}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {mode === 'join' && (
                    <div className="card" style={{ maxWidth: '500px' }}>
                        <h3 className="card-title" style={{ marginBottom: '1rem' }}>Join with Invite Code</h3>
                        <form onSubmit={handleJoin}>
                            <div className="form-group">
                                <label className="form-label">Invite Code</label>
                                <input type="text" className="form-input" placeholder="e.g. A3F9K2"
                                    value={inviteCode} onChange={e => setInviteCode(e.target.value.toUpperCase())} required
                                    style={{ fontFamily: 'monospace', fontSize: '1.2rem', letterSpacing: '2px', textAlign: 'center' }} />
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <button type="submit" className="btn btn-primary" disabled={loading}>
                                    {loading ? 'Joining...' : '🔗 Join Team'}
                                </button>
                                <button type="button" className="btn btn-secondary" onClick={() => { setMode(null); clearError(); }}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">{team?.name || 'Your Team'} 👥</h1>
                <p className="page-subtitle">{team?.members?.length || 0} members</p>
            </div>

            <div className="grid-2">
                <div className="card">
                    <h3 className="card-title" style={{ marginBottom: '1rem' }}>Invite Code</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
                        Share this code with your teammates to join:
                    </p>
                    <div className="invite-code" onClick={copyCode} title="Click to copy">
                        {team?.inviteCode || '------'}
                    </div>
                    {copied && <p style={{ color: 'var(--success)', fontSize: '0.8rem', marginTop: '0.5rem' }}>✅ Copied!</p>}
                </div>

                <div className="card">
                    <h3 className="card-title" style={{ marginBottom: '1rem' }}>Settings</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Check-in Frequency</span>
                            <span style={{ fontWeight: 600 }}>{team?.settings?.checkInFrequency}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Privacy Threshold</span>
                            <span style={{ fontWeight: 600 }}>{team?.settings?.anonymityThreshold} min responses</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Check-in Day</span>
                            <span style={{ fontWeight: 600 }}>{team?.settings?.checkInDay}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginTop: '1.5rem' }}>
                <h3 className="card-title" style={{ marginBottom: '1rem' }}>Members</h3>
                <ul className="member-list">
                    {(team?.members || []).map(m => (
                        <li key={m._id} className="member-item">
                            <div className="member-avatar">{m.name?.charAt(0).toUpperCase()}</div>
                            <div style={{ flex: 1 }}>
                                <div className="member-name">{m.name}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{m.email}</div>
                            </div>
                            <span className={`member-role role-${m.role}`}>{m.role}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
