import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const AdminLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Clear any stale old tokens before login
        localStorage.removeItem('userInfo');

        const res = await login(email, password);
        if (res.success) {
            const role = res.user.role;
            console.log('Admin login success, role:', role);
            if (role === 'stationeryAdmin') {
                navigate('/admin/stationery-dashboard');
            } else if (role === 'amenityAdmin') {
                navigate('/admin/amenity-dashboard');
            } else {
                setError(`Not authorized as Admin. Role received: "${role}"`);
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
                    <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Admin Portal</h2>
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
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Admin Login</button>
                    </form>
                </div>
            </div>
        </>
    );
};

export default AdminLogin;
