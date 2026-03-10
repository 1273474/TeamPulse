import { NavLink, useNavigate } from 'react-router-dom';
import useStore from '../../store/useStore';

export default function Sidebar() {
    const { user, logout } = useStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                Team<span>Pulse</span> 💓
            </div>
            <ul className="sidebar-nav">
                <li><NavLink to="/dashboard">📊 Dashboard</NavLink></li>
                <li><NavLink to="/checkin">✍️ Check-in</NavLink></li>
                <li><NavLink to="/kudos">🎉 Kudos</NavLink></li>
                <li><NavLink to="/team">👥 Team</NavLink></li>
                {(user?.role === 'MANAGER' || user?.role === 'ADMIN') && (
                    <li><NavLink to="/insights">🧠 Insights</NavLink></li>
                )}
            </ul>
            <div className="sidebar-user">
                <div className="sidebar-avatar">
                    {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="sidebar-user-info">
                    <div className="sidebar-user-name">{user?.name}</div>
                    <div className="sidebar-user-role">{user?.role}</div>
                </div>
                <button className="btn btn-danger" onClick={handleLogout} style={{ padding: '0.4rem 0.6rem', fontSize: '0.75rem' }}>
                    Exit
                </button>
            </div>
        </aside>
    );
}
