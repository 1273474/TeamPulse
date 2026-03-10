import { Link, Navigate } from 'react-router-dom';
import useStore from '../store/useStore';

export default function Landing() {
    const { isAuthenticated } = useStore();

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <div className="landing-page">
            <h1 className="landing-title">
                Team<span>Pulse</span> 💓
            </h1>
            <p className="landing-subtitle">
                Anonymous team health tracking. Get honest feedback, spot burnout early, and celebrate wins — without compromising privacy.
            </p>
            <div className="landing-buttons">
                <Link to="/register" className="btn btn-primary btn-lg">Get Started</Link>
                <Link to="/login" className="btn btn-secondary btn-lg">Sign In</Link>
            </div>
            <div className="landing-features">
                <div className="feature-card">
                    <div className="feature-icon">🔒</div>
                    <div className="feature-title">Truly Anonymous</div>
                    <div className="feature-desc">Check-ins have no user ID in the database. Not even admins can trace responses.</div>
                </div>
                <div className="feature-card">
                    <div className="feature-icon">📊</div>
                    <div className="feature-title">Smart Insights</div>
                    <div className="feature-desc">Aggregated mood trends, burnout alerts, and response rates — all privacy-safe.</div>
                </div>
                <div className="feature-card">
                    <div className="feature-icon">🎉</div>
                    <div className="feature-title">Live Kudos</div>
                    <div className="feature-desc">Send real-time appreciation to teammates. Stay anonymous or show your name.</div>
                </div>
            </div>
        </div>
    );
}
