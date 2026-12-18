import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from '../context/auth-context';

const Navbar = () => {
    const { isAuthenticated, logout, user } = useContext(AuthContext);
    const [menuOpen, setMenuOpen] = useState(false);
    const navigate = useNavigate();

    const closeMenu = () => setMenuOpen(false);

    const handleLogout = () => {
        logout();
        closeMenu();
        navigate('/');
    };

    return (
        <header className="navbar">
            <div className="container nav-content">
                <Link to="/" className="logo-container" onClick={closeMenu}>
                    <img src="/logo-icon.png" alt="RegalNovaTech Logo" width="40" height="40" style={{ height: '40px', width: '40px', borderRadius: '8px' }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', fontWeight: '700', fontSize: '1.25rem' }}>
                        <span style={{ color: 'var(--primary)' }}>RegalNova</span>
                        <span style={{ color: 'var(--gold)' }}>Tech</span>
                    </div>
                </Link>

                <button
                    type="button"
                    className="nav-toggle"
                    aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((prev) => !prev)}
                >
                    {menuOpen ? '✕' : '☰'}
                </button>

                <nav className={`nav-links${menuOpen ? ' open' : ''}`} aria-label="Main navigation">
                    <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
                    <NavLink to="/about" onClick={closeMenu}>About</NavLink>
                    <NavLink to="/services" onClick={closeMenu}>Services</NavLink>
                    <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>

                    <div className="nav-actions">
                        {isAuthenticated ? (
                            <>
                                <NavLink to="/dashboard" onClick={closeMenu} style={{ color: 'var(--gold)' }}>Dashboard</NavLink>
                                {user?.role === 'admin' && (
                                    <NavLink to="/admin" onClick={closeMenu} style={{ color: 'var(--accent)' }}>Admin Panel</NavLink>
                                )}
                                <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">Logout</button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" onClick={closeMenu} className="btn btn-outline btn-sm">Login</Link>
                                <Link to="/signup" onClick={closeMenu} className="btn btn-primary btn-sm">Sign Up</Link>
                            </>
                        )}
                    </div>
                </nav>
            </div>
        </header>
    );
};

export default Navbar;
