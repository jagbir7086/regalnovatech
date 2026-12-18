import { useState, useEffect, useCallback, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config/api';
import { AuthContext } from '../context/auth-context';

const AdminDashboard = () => {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [deletingId, setDeletingId] = useState(null);
    const navigate = useNavigate();
    const { logout } = useContext(AuthContext);

    const fetchMessages = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/contact`, {
                headers: {
                    'x-auth-token': token,
                },
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.msg || 'Failed to fetch messages');
            }
            setMessages(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error fetching messages:', err);
            setError(err.message || 'Unable to load contact messages.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMessages();
    }, [fetchMessages]);

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this message permanently?')) {
            return;
        }
        setDeletingId(id);
        setError('');
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/contact/${id}`, {
                method: 'DELETE',
                headers: {
                    'x-auth-token': token,
                },
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.msg || 'Failed to delete message');
            }
            setMessages((prev) => prev.filter((msg) => msg._id !== id));
        } catch (err) {
            console.error('Error deleting message:', err);
            setError(err.message || 'Unable to delete message.');
        } finally {
            setDeletingId(null);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filteredMessages = normalizedQuery
        ? messages.filter((msg) =>
              [msg.name, msg.email, msg.subject, msg.message]
                  .filter(Boolean)
                  .some((field) => field.toLowerCase().includes(normalizedQuery))
          )
        : messages;

    return (
        <div className="section" style={{ minHeight: '80vh', paddingTop: 'calc(var(--header-height) + 3rem)' }}>
            <div className="container">
                <div className="dashboard-header">
                    <div>
                        <span className="section-label">Administration</span>
                        <h1 style={{ marginBottom: 0 }}>Admin Dashboard</h1>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <button type="button" onClick={() => navigate('/dashboard')} className="btn btn-outline btn-sm">
                            My Profile
                        </button>
                        <button type="button" onClick={() => navigate('/')} className="btn btn-outline btn-sm">
                            Back to Home
                        </button>
                        <button type="button" onClick={handleLogout} className="btn btn-danger btn-sm">
                            Logout
                        </button>
                    </div>
                </div>

                <div className="glass-panel" style={{ padding: '2rem', borderRadius: '16px' }}>
                    <div className="admin-toolbar">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                            <h2 style={{ marginBottom: 0, fontSize: '1.5rem' }}>Contact Form Submissions</h2>
                            <span className="badge">{messages.length} total</span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <input
                                type="search"
                                className="form-input admin-search"
                                placeholder="Search messages..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                aria-label="Search contact messages"
                            />
                            <button
                                type="button"
                                onClick={fetchMessages}
                                className="btn btn-outline btn-sm"
                                disabled={loading}
                            >
                                {loading ? 'Loading...' : 'Refresh'}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="alert alert-error" role="alert">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <p style={{ marginBottom: 0 }}>Loading messages...</p>
                    ) : filteredMessages.length === 0 ? (
                        <p style={{ marginBottom: 0 }}>
                            {normalizedQuery
                                ? 'No messages match your search.'
                                : 'No messages received yet.'}
                        </p>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--text-main)', minWidth: '680px' }}>
                                <thead>
                                    <tr style={{ background: 'rgba(59, 130, 246, 0.1)', textAlign: 'left' }}>
                                        <th style={{ padding: '1rem' }}>Date</th>
                                        <th style={{ padding: '1rem' }}>Name</th>
                                        <th style={{ padding: '1rem' }}>Email</th>
                                        <th style={{ padding: '1rem' }}>Subject</th>
                                        <th style={{ padding: '1rem' }}>Message</th>
                                        <th style={{ padding: '1rem', textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredMessages.map((msg) => (
                                        <tr key={msg._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                                            <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
                                                {new Date(msg.date).toLocaleDateString()}
                                            </td>
                                            <td style={{ padding: '1rem', fontWeight: '500' }}>{msg.name}</td>
                                            <td style={{ padding: '1rem', color: 'var(--primary)' }}>
                                                <a href={`mailto:${msg.email}`}>{msg.email}</a>
                                            </td>
                                            <td style={{ padding: '1rem' }}>{msg.subject}</td>
                                            <td style={{ padding: '1rem', color: 'var(--text-muted)', maxWidth: '300px', wordBreak: 'break-word' }}>
                                                {msg.message}
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                                <button
                                                    type="button"
                                                    className="btn btn-danger btn-sm"
                                                    style={{ padding: '0.4rem 0.85rem', fontSize: '0.82rem' }}
                                                    disabled={deletingId === msg._id}
                                                    onClick={() => handleDelete(msg._id)}
                                                >
                                                    {deletingId === msg._id ? 'Deleting...' : 'Delete'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
