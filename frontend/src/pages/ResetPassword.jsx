import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';

const ResetPassword = () => {
    const location = useLocation();
    const [token, setToken]       = useState(location.state?.token || '');
    const [newPwd, setNewPwd]     = useState('');
    const [confirmPwd, setConfirmPwd] = useState('');
    const [msg, setMsg]           = useState(null);
    const [loading, setLoading]   = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg(null);
        if (newPwd !== confirmPwd) {
            setMsg({ type: 'error', text: 'Passwords do not match' });
            return;
        }
        if (newPwd.length < 6) {
            setMsg({ type: 'error', text: 'Password must be at least 6 characters' });
            return;
        }
        setLoading(true);
        try {
            await api.post('/users/reset-password', { token: token.trim(), newPassword: newPwd });
            setMsg({ type: 'success', text: 'Password reset successfully! Redirecting to login...' });
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            const errMsg = err.response?.data?.message || 'Reset failed';
            setMsg({ type: 'error', text: errMsg });
            console.error('Reset error:', err.response?.data);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="auth-background"></div>
            <div className="auth-centered">
                <div className="card" style={{ width: '100%', maxWidth: '420px' }}>
                    <h2 style={{ textAlign: 'center', marginBottom: '6px' }}>Reset Password</h2>
                    <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.9rem', marginBottom: '20px' }}>
                        Paste your reset token and set a new password.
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
                            <label>Reset Token</label>
                            <input
                                className="form-control" value={token}
                                onChange={e => setToken(e.target.value)}
                                placeholder="Paste token here" required
                            />
                        </div>
                        <div className="form-group" style={{ marginTop: '14px' }}>
                            <label>New Password</label>
                            <input
                                type="password" className="form-control" value={newPwd}
                                onChange={e => setNewPwd(e.target.value)} required
                            />
                        </div>
                        <div className="form-group" style={{ marginTop: '14px' }}>
                            <label>Confirm New Password</label>
                            <input
                                type="password" className="form-control" value={confirmPwd}
                                onChange={e => setConfirmPwd(e.target.value)} required
                            />
                        </div>
                        <button type="submit" className="btn btn-primary"
                            style={{ width: '100%', marginTop: '20px' }} disabled={loading}>
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>

                    <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.9rem' }}>
                        <Link to="/forgot-password">← Back to Forgot Password</Link>
                    </p>
                </div>
            </div>
        </>
    );
};

export default ResetPassword;
