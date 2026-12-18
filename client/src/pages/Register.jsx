import { useState, useContext } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/auth-context';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const navigate = useNavigate();
    const { register, isAuthenticated, user, loading } = useContext(AuthContext);

    if (!loading && isAuthenticated) {
        return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
    }

    const { name, email, password, confirmPassword } = formData;

    const onChange = (e) => {
        setError('');
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (name.trim().length < 2) {
            setError('Please enter your full name (at least 2 characters).');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setSubmitting(true);
        try {
            const registeredUser = await register({
                name: name.trim(),
                email: email.trim(),
                password,
            });
            navigate(registeredUser?.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
        } catch (err) {
            const msg =
                err.response?.data?.msg ||
                'Unable to create account. Please check your connection and try again.';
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
                    <h2>Create Account</h2>
                    <p>Sign up to access your RegalNovaTech portal.</p>
                </div>

                {error && (
                    <div className="alert alert-error" role="alert" aria-live="polite">
                        {error}
                    </div>
                )}

                <div className="form-group">
                    <label className="form-label" htmlFor="register-name">Full Name</label>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Rahul Sharma"
                        name="name"
                        id="register-name"
                        value={name}
                        onChange={onChange}
                        required
                        minLength={2}
                        autoComplete="name"
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="register-email">Email Address</label>
                    <input
                        type="email"
                        className="form-input"
                        placeholder="you@example.com"
                        name="email"
                        id="register-email"
                        value={email}
                        onChange={onChange}
                        required
                        autoComplete="email"
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="register-password">Password</label>
                    <div className="password-wrapper">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            className="form-input"
                            placeholder="Minimum 6 characters"
                            name="password"
                            id="register-password"
                            value={password}
                            onChange={onChange}
                            minLength={6}
                            required
                            autoComplete="new-password"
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

                <div className="form-group">
                    <label className="form-label" htmlFor="register-confirm-password">Confirm Password</label>
                    <div className="password-wrapper">
                        <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            className="form-input"
                            placeholder="Re-enter your password"
                            name="confirmPassword"
                            id="register-confirm-password"
                            value={confirmPassword}
                            onChange={onChange}
                            minLength={6}
                            required
                            autoComplete="new-password"
                        />
                        <button
                            type="button"
                            className="password-toggle"
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                            aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        >
                            {showConfirmPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                    <span className="form-hint">Must be at least 6 characters and match your password.</span>
                </div>

                <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '0.5rem' }}
                    disabled={submitting}
                >
                    {submitting ? 'Creating Account...' : 'Sign Up'}
                </button>

                <div className="auth-footer">
                    Already have an account?
                    <Link to="/login" className="auth-switch-link">Login</Link>
                </div>
            </form>
        </div>
    );
};

export default Register;
