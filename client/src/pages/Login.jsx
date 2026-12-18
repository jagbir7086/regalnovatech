import { useState, useContext } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/auth-context';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();
    const { login, isAuthenticated, user, loading } = useContext(AuthContext);

    if (!loading && isAuthenticated) {
        return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
    }

    const { email, password } = formData;

    const onChange = (e) => {
        setError('');
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            const loggedInUser = await login({
                email: email.trim(),
                password,
            });
            const fallbackRoute = loggedInUser?.role === 'admin' ? '/admin' : '/dashboard';
            const redirectTo = location.state?.from || fallbackRoute;
            navigate(redirectTo, { replace: true });
        } catch (err) {
            const msg =
                err.response?.data?.msg ||
                'Login failed. Please check your credentials and try again.';
            setError(msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <form className="auth-form animate-slide-up" onSubmit={onSubmit}>
                <div className="auth-header">
                    <div className="auth-brand">
                        <img src="/logo-icon.png" alt="RegalNovaTech" width="28" height="28" style={{ width: '28px', height: '28px', borderRadius: '6px' }} />
                        <span>
                            <span style={{ color: 'var(--primary)' }}>RegalNova</span>
                            <span style={{ color: 'var(--gold)' }}>Tech</span>
                        </span>
                    </div>
                    <h2>Welcome Back</h2>
                    <p>Sign in to access your account dashboard.</p>
                </div>

                {error && (
                    <div className="alert alert-error" role="alert" aria-live="polite">
                        {error}
                    </div>
                )}

                <div className="form-group">
                    <label className="form-label" htmlFor="login-email">Email Address</label>
                    <input
                        type="email"
                        className="form-input"
                        placeholder="you@example.com"
                        name="email"
                        id="login-email"
                        value={email}
                        onChange={onChange}
                        required
                        autoComplete="email"
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="login-password">Password</label>
                    <div className="password-wrapper">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            className="form-input"
                            placeholder="Enter your password"
                            name="password"
                            id="login-password"
                            value={password}
                            onChange={onChange}
                            minLength={6}
                            required
                            autoComplete="current-password"
                        />
                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '0.5rem' }}
                    disabled={submitting}
                >
                    {submitting ? 'Signing In...' : 'Login'}
                </button>

                <div className="auth-footer">
                    Don&apos;t have an account?
                    <Link to="/signup" className="auth-switch-link">Sign Up</Link>
                </div>
            </form>
        </div>
    );
};

export default Login;
