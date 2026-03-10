import { Component } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';

export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="landing-page" style={{ padding: '2rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>⚠️</div>
                    <h1 className="page-title">Oops! Something went wrong.</h1>
                    <p className="page-subtitle" style={{ marginBottom: '2rem', maxWidth: '500px' }}>
                        We&apos;ve hit an unexpected error. Don&apos;t worry, your data is safe. Try refreshing the page or going back to the dashboard.
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={() => window.location.reload()}
                        >
                            🔄 Refresh Page
                        </button>
                        <Link to="/dashboard" className="btn btn-secondary btn-lg" onClick={() => this.setState({ hasError: false })}>
                            📊 Go to Dashboard
                        </Link>
                    </div>
                    {import.meta.env.DEV && (
                        <pre style={{ marginTop: '2rem', padding: '1rem', background: 'var(--bg-card)', borderRadius: 'var(--radius)', textAlign: 'left', overflowX: 'auto', fontSize: '0.85rem', color: 'var(--danger)' }}>
                            {this.state.error?.toString()}
                        </pre>
                    )}
                </div>
            );
        }

        return this.props.children;
    }
}

ErrorBoundary.propTypes = {
    children: PropTypes.node
};
