import { useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const StationeryDashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState({ totalProducts: 0, totalOrders: 0, totalSales: 0 });
    const [pendingRequests, setPendingRequests] = useState([]);
    const [recentOrders, setRecentOrders] = useState([]);
    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [topSellingProducts, setTopSellingProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const { data: statsData } = await api.get('/users/stats');
                setStats(statsData);

                const { data: requestsData } = await api.get('/requests');
                setPendingRequests(requestsData.filter(r => r.status === 'pending').slice(0, 5));

                const { data: transactionsData } = await api.get('/analytics/transactions');
                setRecentOrders(transactionsData.slice(0, 5));

                const { data: lowStockData } = await api.get('/analytics/low-stock');
                setLowStockProducts(lowStockData);

                const { data: topSellingData } = await api.get('/analytics/top-selling');
                setTopSellingProducts(topSellingData);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchDashboardData();
    }, [user]);

    if (!user || loading) {
        return <div className="container" style={{ marginTop: '30px' }}>Loading Dashboard...</div>;
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>Stationery Dashboard</h1>
            </div>

            {/* Stats Cards */}
            <div className="dashboard-grid">
                <div className="stat-card sales">
                    <h3>Total Sales</h3>
                    <h1>₹{stats.totalSales}</h1>
                </div>
                <div className="stat-card requests">
                    <h3>Total Requests</h3>
                    <h1>{stats.totalOrders}</h1>
                </div>
                <div className="stat-card products">
                    <h3>Products</h3>
                    <h1>{stats.totalProducts}</h1>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="action-area">
                <Link to="/admin/inventory" className="action-btn primary">Manage Inventory</Link>
                <Link to="/admin/requests" className="action-btn secondary">Manage Requests</Link>
                <Link to="/admin/categories" className="action-btn secondary">Manage Categories</Link>
            </div>

            {/* Low Stock Alerts */}
            {lowStockProducts.length > 0 && (
                <div className="content-card" style={{ marginBottom: '20px', border: '2px solid #f59e0b' }}>
                    <h3 style={{ color: '#f59e0b' }}>⚠️ Low Stock Alerts</h3>
                    <table className="styled-table">
                        <thead>
                            <tr><th>Product</th><th>Category</th><th>Remaining Qty</th><th>Status</th></tr>
                        </thead>
                        <tbody>
                            {lowStockProducts.map(product => (
                                <tr key={product.id || product._id}>
                                    <td style={{ fontWeight: 500 }}>{product.name}</td>
                                    <td>{product.category}</td>
                                    <td style={{ fontWeight: 700, color: '#ef4444' }}>{product.quantity}</td>
                                    <td><span className="badge badge-warning">Low Stock</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Top Selling Products */}
            {topSellingProducts.length > 0 && (
                <div className="content-card" style={{ marginBottom: '20px' }}>
                    <h3>🏆 Top Selling Products</h3>
                    <table className="styled-table">
                        <thead>
                            <tr><th>Rank</th><th>Product</th><th>Category</th><th>Total Sold</th></tr>
                        </thead>
                        <tbody>
                            {topSellingProducts.map((product, index) => (
                                <tr key={product.id || product._id}>
                                    <td style={{ fontWeight: 700 }}>{index + 1}</td>
                                    <td style={{ fontWeight: 500 }}>{product.name}</td>
                                    <td>{product.category}</td>
                                    <td style={{ fontWeight: 700, color: '#10b981' }}>{product.totalSold || product.total_sold}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Tables */}
            <div className="content-grid">
                {/* Pending Requests */}
                <div className="content-card">
                    <h3>Pending Requests</h3>
                    {pendingRequests.length === 0 ? (
                        <p style={{ color: '#64748b', fontStyle: 'italic', padding: '10px' }}>No pending requests.</p>
                    ) : (
                        <table className="styled-table">
                            <thead>
                                <tr><th>Item</th><th>Student</th><th>Date</th></tr>
                            </thead>
                            <tbody>
                                {pendingRequests.map(req => (
                                    <tr key={req.id || req._id}>
                                        <td style={{ fontWeight: 500 }}>
                                            {req.item_name || req.productId?.name || 'Unknown Item'}
                                        </td>
                                        <td>
                                            {req.student_name || req.studentId?.name || 'N/A'}
                                            {(req.user_id || req.studentId?._id) &&
                                                <small style={{ color: '#64748b', display: 'block' }}>
                                                    ID: {req.user_id || req.studentId?._id}
                                                </small>
                                            }
                                        </td>
                                        <td style={{ color: '#64748b' }}>
                                            {new Date(req.created_at || req.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                    <div style={{ textAlign: 'right' }}>
                        <Link to="/admin/requests" className="view-all-link">View All Requests →</Link>
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="content-card">
                    <h3>Recent Transactions</h3>
                    {recentOrders.length === 0 ? (
                        <p style={{ color: '#64748b', fontStyle: 'italic', padding: '10px' }}>No recent transactions.</p>
                    ) : (
                        <table className="styled-table">
                            <thead>
                                <tr><th>Student</th><th>Item</th><th>Amount</th><th>Date</th></tr>
                            </thead>
                            <tbody>
                                {recentOrders.map(txn => (
                                    <tr key={txn.id || txn._id}>
                                        <td>{txn.student_name || txn.studentId?.name || 'N/A'}</td>
                                        <td>{txn.product_name || txn.productId?.name || 'N/A'}</td>
                                        <td style={{ fontWeight: '700', color: '#10b981' }}>+₹{txn.amount}</td>
                                        <td style={{ color: '#64748b' }}>
                                            {new Date(txn.issued_at || txn.issuedAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StationeryDashboard;
