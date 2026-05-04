import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Clear any stale old tokens before login
        localStorage.removeItem('userInfo');

        const res = await login(email, password);
        setLoading(false);

        if (res.success) {
            const role = res.user.role;
            console.log('Login success, role:', role);
            if (role === 'student') {
                navigate('/student/dashboard');
            } else if (role === 'stationeryAdmin') {
                navigate('/admin/stationery-dashboard');
            } else if (role === 'amenityAdmin') {
                navigate('/admin/amenity-dashboard');
            } else {
                setError(`Unknown role: "${role}". Please contact admin.`);
            }
        } else {
            setError(res.message);
        }
    };

    return (
        <>
            <div className="auth-background"></div>
            <div className="auth-centered">
                <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
                    <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Login</h2>
                    {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                className="form-control"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                className="form-control"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                            {loading ? 'Logging in...' : 'Login'}
                        </button>
                    </form>
                    <p style={{ marginTop: '16px', textAlign: 'center' }}>
                        New Customer? <Link to="/register">Register</Link>
                    </p>
                    <p style={{ marginTop: '8px', textAlign: 'center' }}>
                        <Link to="/forgot-password" style={{ fontSize: '0.9rem', color: '#3b82f6' }}>Forgot Password?</Link>
                    </p>
                    <p style={{ marginTop: '24px', textAlign: 'center', fontSize: '12px', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                        <span style={{ fontSize: '14px' }}>🔒</span> Secure campus portal
                    </p>
                </div>
            </div>
        </>
    );
};

export default Login;
