import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/auth-context';

const Footer = () => {
    const { isAuthenticated, user } = useContext(AuthContext);

    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-content">
                    {/* Brand Column */}
                    <div style={{ flex: '1 1 300px' }}>
                        <div className="logo-container" style={{ marginBottom: '1.25rem' }}>
                            <img src="/logo-icon.png" alt="RegalNovaTech Logo" width="32" height="32" style={{ height: '32px', width: '32px', borderRadius: '6px' }} />
                            <div style={{ display: 'flex', alignItems: 'center', gap: '2px', fontWeight: '700', fontSize: '1.25rem' }}>
                                <span style={{ color: 'var(--primary)' }}>RegalNova</span>
                                <span style={{ color: 'var(--gold)' }}>Tech</span>
                            </div>
                        </div>
                        <p style={{ maxWidth: '300px', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                            Empowering the next generation of enterprises with cutting-edge software solutions and strategic innovation.
                        </p>
                        <div className="footer-contact">
                            <p><strong>Address:</strong> Kanta Toli, Ranchi, Jharkhand</p>
                            <p><strong>Email:</strong> contact@regalnovatech.com</p>
                            <p><strong>Phone:</strong> +91 XXXXX XXXXX</p>
                        </div>
                    </div>

                    {/* Links Columns */}
                    <div className="footer-grid" style={{ flex: '2 1 300px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '2rem' }}>
                        <div className="footer-col">
                            <h4>Company</h4>
                            <Link to="/about">About Us</Link>
                            <Link to="/about">Our Team</Link>
                            <Link to="/services">Solutions</Link>
                            <Link to="/contact">Careers</Link>
                            {user?.role === 'admin' && (
                                <Link to="/admin" style={{ color: 'var(--primary)' }}>Admin Dashboard</Link>
                            )}
                        </div>
                        <div className="footer-col">
                            <h4>Services</h4>
                            <Link to="/services">Cloud Solutions</Link>
                            <Link to="/services">AI &amp; ML</Link>
                            <Link to="/services">Cybersecurity</Link>
                            <Link to="/services">Software Dev</Link>
                        </div>
                        <div className="footer-col">
                            <h4>Account</h4>
                            {isAuthenticated ? (
                                <Link to="/dashboard">Dashboard</Link>
                            ) : (
                                <>
                                    <Link to="/login">Login</Link>
                                    <Link to="/signup">Sign Up</Link>
                                </>
                            )}
                            <Link to="/contact">Contact</Link>
                            <Link to="/about">About Company</Link>
                        </div>
                    </div>
                </div>

                <div className="copyright">
                    <p>&copy; {new Date().getFullYear()} RegalNovaTech. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
