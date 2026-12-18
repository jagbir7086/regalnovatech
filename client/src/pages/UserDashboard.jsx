import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/auth-context';

const UserDashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const joinedDate = user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
          })
        : null;

    return (
        <div className="section" style={{ minHeight: '80vh', paddingTop: 'calc(var(--header-height) + 3rem)' }}>
            <div className="container">
                <div className="dashboard-header">
                    <div>
                        <span className="section-label">Portal</span>
                        <h1 style={{ marginBottom: 0 }}>Welcome, {user?.name || 'User'}</h1>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        {user?.role === 'admin' && (
                            <button type="button" onClick={() => navigate('/admin')} className="btn btn-primary btn-sm">
                                Go to Admin Panel
                            </button>
                        )}
                        <button type="button" onClick={handleLogout} className="btn btn-danger btn-sm">
                            Logout
                        </button>
                    </div>
                </div>

                <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👋</div>
                    <h2 style={{ marginBottom: '0.75rem', color: 'var(--text-main)' }}>Your Account Profile</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                        Signed in as <strong>{user?.role === 'admin' ? 'System Administrator' : 'Standard User'}</strong>.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', alignItems: 'center' }}>
                        <div style={{ padding: '1rem 1.25rem', background: 'var(--bg-dark)', borderRadius: '8px', width: '100%', maxWidth: '440px', display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Name</span>
                            <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>{user?.name}</span>
                        </div>
                        <div style={{ padding: '1rem 1.25rem', background: 'var(--bg-dark)', borderRadius: '8px', width: '100%', maxWidth: '440px', display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Email</span>
                            <span style={{ color: 'var(--text-main)', fontWeight: '600', wordBreak: 'break-all' }}>{user?.email}</span>
                        </div>
                        <div style={{ padding: '1rem 1.25rem', background: 'var(--bg-dark)', borderRadius: '8px', width: '100%', maxWidth: '440px', display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Role</span>
                            <span className="badge">{user?.role === 'admin' ? 'Admin' : 'User'}</span>
                        </div>
                        {joinedDate && (
                            <div style={{ padding: '1rem 1.25rem', background: 'var(--bg-dark)', borderRadius: '8px', width: '100%', maxWidth: '440px', display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                                <span style={{ color: 'var(--text-muted)' }}>Member Since</span>
                                <span style={{ color: 'var(--text-main)', fontWeight: '500' }}>{joinedDate}</span>
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginTop: '2.25rem' }}>
                        <Link to="/services" className="btn btn-outline btn-sm">Explore Services</Link>
                        <Link to="/contact" className="btn btn-primary btn-sm">Contact Support</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserDashboard;
