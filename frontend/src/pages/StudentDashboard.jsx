import { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';
import api from '../services/api';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
    const { user } = useContext(AuthContext);
    const [recentRequests, setRecentRequests] = useState([]);

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                const id = userInfo?._id || userInfo?.id;
                if (!id) return;
                const { data } = await api.get(`/requests/my?studentId=${id}`);
                setRecentRequests(data.slice(0, 5));
            } catch (err) {
                console.error('Error fetching requests:', err);
            }
        };
        fetchRequests();
    }, []);

    return (
        <div className="container" style={{ marginTop: '30px' }}>
            <h1>Welcome, {user?.name}</h1>

            <div className="dashboard-grid">
                <div className="balance-card" style={{
                    background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
                    color: 'white', padding: '24px', borderRadius: '16px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }}>
                    <h2>ID Number: #{String(user?._id || user?.id).slice(-8).toUpperCase()}</h2>
                    <p style={{ marginTop: '10px' }}>{user?.department}</p>
                    <h1 style={{ fontSize: '2.5rem', margin: '20px 0' }}>₹{user?.balance}</h1>
                    <p>Available Balance</p>
                </div>

                <div className="card">
                    <h3>Quick Actions</h3>
                    <div style={{ display: 'grid', gap: '10px', marginTop: '20px' }}>
                        <Link to="/products" className="btn btn-primary" style={{ textAlign: 'center' }}>Buy Stationery</Link>
                        <Link to="/my-requests" className="btn btn-secondary" style={{ textAlign: 'center' }}>My Requests</Link>
                    </div>
                </div>
            </div>

            <h2 style={{ marginTop: '40px' }}>My Recent Requests</h2>
            <table className="table">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Quantity</th>
                        <th>Status</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    {recentRequests.map((req) => (
                        <tr key={req.id || req._id}>
                            <td>{req.item_name || req.productId?.name || 'N/A'}</td>
                            <td>{req.quantity}</td>
                            <td>
                                <span className={`status-badge status-${req.status}`}>
                                    {req.status}
                                </span>
                            </td>
                            <td>{new Date(req.created_at || req.createdAt).toLocaleDateString()}</td>
                        </tr>
                    ))}
                    {recentRequests.length === 0 && (
                        <tr>
                            <td colSpan="4" style={{ textAlign: 'center' }}>No recent requests</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default StudentDashboard;
