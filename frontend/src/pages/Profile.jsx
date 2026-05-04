import { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';
import api from '../services/api';

const ROLE_LABEL = {
    student:         { text: 'Student',          bg: '#3b82f6' },
    stationeryAdmin: { text: 'Stationery Admin',  bg: '#8b5cf6' },
    amenityAdmin:    { text: 'Amenity Admin',      bg: '#14b8a6' },
};

const StatCard = ({ label, value, color }) => (
    <div
        style={{
            background: '#fff', borderRadius: '12px', padding: '24px 20px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)', borderTop: `4px solid ${color}`,
            textAlign: 'center', transition: 'transform 0.2s', cursor: 'default',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
    >
        <div style={{ fontSize: '2rem', fontWeight: 700, color }}>{value}</div>
        <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px', fontWeight: 500 }}>{label}</div>
    </div>
);

const inputStyle = {
    width: '100%', padding: '9px 12px', borderRadius: '8px',
    border: '1px solid #cbd5e1', fontSize: '0.95rem',
    outline: 'none', boxSizing: 'border-box', marginTop: '4px',
};

const Profile = () => {
    const { user, updateBalance } = useContext(AuthContext);
    const [requests, setRequests]       = useState([]);
    const [loadingStats, setLoadingStats] = useState(true);

    // panels
    const [panel, setPanel] = useState(null); // 'edit' | 'password' | null

    // edit profile form
    const [editName, setEditName]   = useState('');
    const [editEmail, setEditEmail] = useState('');
    const [editMsg, setEditMsg]     = useState(null);
    const [editLoading, setEditLoading] = useState(false);

    // change password form
    const [oldPwd, setOldPwd]       = useState('');
    const [newPwd, setNewPwd]       = useState('');
    const [confirmPwd, setConfirmPwd] = useState('');
    const [pwdMsg, setPwdMsg]       = useState(null);
    const [pwdLoading, setPwdLoading] = useState(false);

    useEffect(() => {
        if (!user) return;
        setEditName(user.name || '');
        setEditEmail(user.email || '');
        const fetchRequests = async () => {
            try {
                if (user.role === 'student') {
                    const id = user.id || user._id;
                    const { data } = await api.get(`/requests/my?studentId=${id}`);
                    setRequests(data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoadingStats(false);
            }
        };
        fetchRequests();
    }, [user]);

    if (!user) return <div className="container" style={{ marginTop: '30px' }}>Not logged in.</div>;

    const role    = ROLE_LABEL[user.role] || { text: user.role, bg: '#64748b' };
    const initial = (user.name || 'U')[0].toUpperCase();
    const total    = requests.length;
    const approved = requests.filter(r => ['approved','issued','completed'].includes(r.status?.toLowerCase())).length;
    const pending  = requests.filter(r => r.status?.toLowerCase() === 'pending').length;
    const spent    = requests
        .filter(r => ['issued','completed'].includes(r.status?.toLowerCase()))
        .reduce((sum, r) => sum + r.quantity * (r.price || r.product_price || r.productId?.price || 0), 0);

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        setEditLoading(true);
        setEditMsg(null);
        try {
            const { data } = await api.put('/users/profile', { name: editName, email: editEmail });
            // update localStorage + context
            const stored = JSON.parse(localStorage.getItem('userInfo') || '{}');
            const updated = { ...stored, name: data.name, email: data.email };
            localStorage.setItem('userInfo', JSON.stringify(updated));
            // reflect balance if returned
            if (data.balance !== undefined) updateBalance(data.balance);
            // force page re-read by reloading user from storage — simplest approach
            window.location.reload();
        } catch (err) {
            setEditMsg({ type: 'error', text: err.response?.data?.message || 'Update failed' });
        } finally {
            setEditLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPwdMsg(null);
        if (newPwd !== confirmPwd) {
            setPwdMsg({ type: 'error', text: 'New passwords do not match' });
            return;
        }
        if (newPwd.length < 6) {
            setPwdMsg({ type: 'error', text: 'Password must be at least 6 characters' });
            return;
        }
        setPwdLoading(true);
        try {
            await api.put('/users/change-password', { oldPassword: oldPwd, newPassword: newPwd });
            setPwdMsg({ type: 'success', text: 'Password changed successfully!' });
            setOldPwd(''); setNewPwd(''); setConfirmPwd('');
        } catch (err) {
            setPwdMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password' });
        } finally {
            setPwdLoading(false);
        }
    };

    const msgBox = (msg) => msg && (
        <div style={{
            padding: '10px 14px', borderRadius: '8px', marginBottom: '14px', fontSize: '0.9rem',
            background: msg.type === 'success' ? '#dcfce7' : '#fee2e2',
            color:      msg.type === 'success' ? '#166534' : '#991b1b',
            border:     `1px solid ${msg.type === 'success' ? '#86efac' : '#fca5a5'}`,
        }}>{msg.text}</div>
    );

    return (
        <div className="container" style={{ marginTop: '30px', paddingBottom: '60px', maxWidth: '860px' }}>

            {/* ── Header Card ── */}
            <div style={{
                background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 60%, #60a5fa 100%)',
                borderRadius: '16px', padding: '36px 32px', color: '#fff',
                display: 'flex', alignItems: 'center', gap: '28px', flexWrap: 'wrap',
                boxShadow: '0 8px 32px rgba(59,130,246,0.3)', marginBottom: '32px',
            }}>
                <div style={{
                    width: '90px', height: '90px', borderRadius: '50%',
                    background: 'rgba(255,255,255,0.25)', border: '3px solid rgba(255,255,255,0.6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '2.4rem', fontWeight: 700, flexShrink: 0,
                }}>{initial}</div>

                <div style={{ flex: 1, minWidth: '180px' }}>
                    <h2 style={{ margin: '0 0 4px', fontSize: '1.6rem', fontWeight: 700 }}>{user.name}</h2>
                    <p style={{ margin: '0 0 10px', opacity: 0.85, fontSize: '0.95rem' }}>{user.email}</p>
                    <span style={{
                        background: role.bg, padding: '3px 14px', borderRadius: '999px',
                        fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.5px',
                        textTransform: 'uppercase', boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                    }}>{role.text}</span>
                    {user.department && (
                        <p style={{ margin: '10px 0 0', opacity: 0.8, fontSize: '0.88rem' }}>🏫 {user.department}</p>
                    )}
                </div>

                {user.role === 'student' && (
                    <div style={{
                        background: 'rgba(255,255,255,0.15)', borderRadius: '12px',
                        padding: '16px 24px', textAlign: 'center',
                        border: '1px solid rgba(255,255,255,0.3)', minWidth: '130px',
                    }}>
                        <div style={{ fontSize: '0.78rem', opacity: 0.85, marginBottom: '4px', fontWeight: 500 }}>WALLET BALANCE</div>
                        <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#bbf7d0' }}>₹{user.balance ?? 0}</div>
                    </div>
                )}
            </div>

            {/* ── Stats (students only) ── */}
            {user.role === 'student' && (
                <>
                    <h3 style={{ marginBottom: '16px', color: '#1e293b' }}>Activity Summary</h3>
                    {loadingStats ? <p style={{ color: '#64748b' }}>Loading stats...</p> : (
                        <div style={{
                            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                            gap: '16px', marginBottom: '32px',
                        }}>
                            <StatCard label="Total Requests" value={total}       color="#3b82f6" />
                            <StatCard label="Approved"       value={approved}    color="#10b981" />
                            <StatCard label="Pending"        value={pending}     color="#f59e0b" />
                            <StatCard label="Total Spent"    value={`₹${spent}`} color="#8b5cf6" />
                        </div>
                    )}
                </>
            )}

            {/* ── Action Buttons ── */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
                <button
                    className="btn btn-primary"
                    style={{ minWidth: '150px' }}
                    onClick={() => setPanel(panel === 'edit' ? null : 'edit')}
                >
                    ✏️ Edit Profile
                </button>
                <button
                    className="btn"
                    style={{ minWidth: '160px', background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1' }}
                    onClick={() => setPanel(panel === 'password' ? null : 'password')}
                >
                    🔒 Change Password
                </button>
            </div>

            {/* ── Edit Profile Panel ── */}
            {panel === 'edit' && (
                <div style={{
                    background: '#fff', borderRadius: '12px', padding: '28px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)', marginBottom: '24px',
                    border: '1px solid #e2e8f0',
                }}>
                    <h3 style={{ marginBottom: '20px', color: '#1e293b' }}>Edit Profile</h3>
                    {msgBox(editMsg)}
                    <form onSubmit={handleEditSubmit}>
                        <div className="form-group">
                            <label>Name</label>
                            <input
                                style={inputStyle} value={editName}
                                onChange={e => setEditName(e.target.value)} required
                            />
                        </div>
                        <div className="form-group" style={{ marginTop: '14px' }}>
                            <label>Email</label>
                            <input
                                type="email" style={inputStyle} value={editEmail}
                                onChange={e => setEditEmail(e.target.value)} required
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                            <button type="submit" className="btn btn-primary" disabled={editLoading}>
                                {editLoading ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button type="button" className="btn"
                                style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1' }}
                                onClick={() => { setPanel(null); setEditMsg(null); }}>
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ── Change Password Panel ── */}
            {panel === 'password' && (
                <div style={{
                    background: '#fff', borderRadius: '12px', padding: '28px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)', marginBottom: '24px',
                    border: '1px solid #e2e8f0',
                }}>
                    <h3 style={{ marginBottom: '20px', color: '#1e293b' }}>Change Password</h3>
                    {msgBox(pwdMsg)}
                    <form onSubmit={handlePasswordSubmit}>
                        <div className="form-group">
                            <label>Current Password</label>
                            <input
                                type="password" style={inputStyle} value={oldPwd}
                                onChange={e => setOldPwd(e.target.value)} required
                            />
                        </div>
                        <div className="form-group" style={{ marginTop: '14px' }}>
                            <label>New Password</label>
                            <input
                                type="password" style={inputStyle} value={newPwd}
                                onChange={e => setNewPwd(e.target.value)} required
                            />
                        </div>
                        <div className="form-group" style={{ marginTop: '14px' }}>
                            <label>Confirm New Password</label>
                            <input
                                type="password" style={inputStyle} value={confirmPwd}
                                onChange={e => setConfirmPwd(e.target.value)} required
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                            <button type="submit" className="btn btn-primary" disabled={pwdLoading}>
                                {pwdLoading ? 'Updating...' : 'Update Password'}
                            </button>
                            <button type="button" className="btn"
                                style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1' }}
                                onClick={() => { setPanel(null); setPwdMsg(null); setOldPwd(''); setNewPwd(''); setConfirmPwd(''); }}>
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default Profile;
