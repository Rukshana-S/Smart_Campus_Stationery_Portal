import { useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const AmenityDashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState({ totalUsers: 0, totalTransactions: 0 });
    const [balanceLogs, setBalanceLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const { data: statsData } = await api.get('/users/stats');
                setStats(statsData);

                const { data: logsData } = await api.get('/balance/logs');
                setBalanceLogs(logsData.slice(0, 5));
                setStats(prev => ({ ...prev, totalTransactions: logsData.length }));
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchDashboardData();
    }, [user?.role, user?.id]);

    if (!user || loading) {
        return <div className="container" style={{ marginTop: '30px' }}>Loading Dashboard...</div>;
    }

    return (
        <div className="container" style={{ marginTop: '30px', paddingBottom: '50px' }}>
            <h1>Dashboard - Amenity Admin</h1>

            {/* Stats Cards */}
            <div className="dashboard-grid">
                <div className="card" style={{ background: '#14b8a6', color: 'white' }}>
                    <h3>Total Users</h3>
                    <h1>{stats.totalUsers}</h1>
                </div>
                <div className="card" style={{ background: '#3b82f6', color: 'white' }}>
                    <h3>Total Transactions</h3>
                    <h1>{stats.totalTransactions}</h1>
                </div>
            </div>

            {/* Action Buttons */}
            <div style={{ marginTop: '30px', marginBottom: '30px', display: 'flex', gap: '20px' }}>
                <Link to="/admin/balance" className="btn btn-accent">Manage Balance</Link>
            </div>

            {/* Recent Balance Transactions */}
            <div className="dashboard-content">
                <div className="card">
                    <h3>Recent Balance Transactions</h3>
                    {balanceLogs.length === 0 ? (
                        <p>No recent transactions.</p>
                    ) : (
                        <table className="table" style={{ width: '100%', marginTop: '10px' }}>
                            <thead>
                                <tr>
                                    <th>Date/Time</th>
                                    <th>Student</th>
                                    <th>Amount</th>
                                    <th>Admin</th>
                                </tr>
                            </thead>
                            <tbody>
                                {balanceLogs.map(log => (
                                    <tr key={log.id || log._id}>
                                        <td>{new Date(log.updated_at || log.updatedAt).toLocaleString()}</td>
                                        <td>{log.studentId?.name || log.student_name || 'Unknown'}</td>
                                        <td style={{ color: 'green', fontWeight: 'bold' }}>+₹{log.amountAdded || log.amount_added}</td>
                                        <td>{log.updatedByAdmin?.name || log.admin_name || 'Unknown'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                    <div style={{ marginTop: '10px', textAlign: 'right' }}>
                        <Link to="/admin/balance" style={{ fontSize: '0.9rem' }}>View All Logs →</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AmenityDashboard;
