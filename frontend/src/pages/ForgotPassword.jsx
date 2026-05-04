import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

const ForgotPassword = () => {
    const [email, setEmail]     = useState('');
    const [token, setToken]     = useState('');
    const [msg, setMsg]         = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMsg(null);
        setToken('');
        try {
            const { data } = await api.post('/users/forgot-password', { email });
            setToken(data.token);
            setMsg({ type: 'success', text: 'Reset token generated successfully.' });
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Something went wrong' });
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(token);
        alert('Token copied to clipboard!');
    };

    const handleGoReset = () => {
        // Pass token via router state so ResetPassword auto-fills it
        navigate('/reset-password', { state: { token } });
    };

    return (
        <>
            <div className="auth-background"></div>
            <div className="auth-centered">
                <div className="card" style={{ width: '100%', maxWidth: '420px' }}>
                    <h2 style={{ textAlign: 'center', marginBottom: '6px' }}>Forgot Password</h2>
                    <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>
                        Enter your registered email to get a reset token.
                    </p>

                    {msg && (
                        <div style={{
                            padding: '10px 14px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem',
                            background: msg.type === 'success' ? '#dcfce7' : '#fee2e2',
                            color:      msg.type === 'success' ? '#166534' : '#991b1b',
                            border:     `1px solid ${msg.type === 'success' ? '#86efac' : '#fca5a5'}`,
                        }}>{msg.text}</div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email" className="form-control" value={email}
                                onChange={e => setEmail(e.target.value)} required
                            />
                        </div>
                        <button type="submit" className="btn btn-primary"
                            style={{ width: '100%', marginTop: '16px' }} disabled={loading}>
                            {loading ? 'Sending...' : 'Get Reset Token'}
                        </button>
                    </form>

                    {token && (
                        <div style={{
                            marginTop: '20px', padding: '14px', borderRadius: '8px',
                            background: '#f0fdf4', border: '1px solid #86efac',
                        }}>
                            <p style={{ margin: '0 0 6px', fontWeight: 600, color: '#166534', fontSize: '0.85rem' }}>
                                🔑 Your Reset Token (valid 15 min):
                            </p>
                            <code style={{
                                display: 'block', wordBreak: 'break-all', fontSize: '0.8rem',
                                color: '#1e293b', background: '#e2e8f0', padding: '8px',
                                borderRadius: '6px', userSelect: 'all',
                            }}>{token}</code>
                            <div style={{ display: 'flex', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
                                <button onClick={handleCopy} style={{
                                    padding: '5px 14px', borderRadius: '6px',
                                    border: '1px solid #86efac', background: '#dcfce7',
                                    color: '#166534', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600,
                                }}>
                                    📋 Copy Token
                                </button>
                                <button onClick={handleGoReset} style={{
                                    padding: '5px 14px', borderRadius: '6px',
                                    border: '1px solid #3b82f6', background: '#eff6ff',
                                    color: '#1d4ed8', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600,
                                }}>
                                    → Reset Password
                                </button>
                            </div>
                        </div>
                    )}

                    <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.9rem' }}>
                        <Link to="/login">← Back to Login</Link>
                    </p>
                </div>
            </div>
        </>
    );
};

export default ForgotPassword;
