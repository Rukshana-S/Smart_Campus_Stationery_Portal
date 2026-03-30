import { useEffect, useState } from 'react';
import api from '../services/api';

const WalletHistory = () => {
    const [walletData, setWalletData] = useState({
        currentBalance: 0,
        recharges: [],
        purchases: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWalletHistory = async () => {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                const id = userInfo?._id || userInfo?.id;
                const { data } = await api.get(`/balance/wallet-history?studentId=${id}`);
                setWalletData(data);
            } catch (error) {
                console.error('Error fetching wallet history:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchWalletHistory();
    }, []);

    if (loading) {
        return <div className="container" style={{ marginTop: '30px' }}>Loading...</div>;
    }

    const totalSpent     = walletData.purchases.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
    const totalRecharged = walletData.recharges.reduce((sum, r) => sum + parseFloat(r.amountAdded || r.amount_added || 0), 0);

    return (
        <div className="container" style={{ marginTop: '30px', marginBottom: '50px' }}>
            <h2>Wallet History</h2>

            {/* Balance Summary */}
            <div className="dashboard-grid" style={{ marginBottom: '30px' }}>
                <div className="stat-card">
                    <h3 style={{ color: '#000' }}>Current Balance</h3>
                    <h1 style={{ color: '#1e293b' }}>₹{parseFloat(walletData.currentBalance).toFixed(2)}</h1>
                </div>
                <div className="stat-card">
                    <h3 style={{ color: '#000' }}>Total Recharged</h3>
                    <h1 style={{ color: '#10b981' }}>₹{totalRecharged.toFixed(2)}</h1>
                </div>
                <div className="stat-card">
                    <h3 style={{ color: '#000' }}>Total Spent</h3>
                    <h1 style={{ color: '#ef4444' }}>₹{totalSpent.toFixed(2)}</h1>
                </div>
            </div>

            {/* Recharge History */}
            <div className="content-card" style={{ marginBottom: '30px' }}>
                <h3>💰 Recharge History</h3>
                {walletData.recharges.length === 0 ? (
                    <p style={{ color: '#64748b', fontStyle: 'italic', padding: '10px' }}>No recharge history.</p>
                ) : (
                    <table className="styled-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Amount</th>
                                <th>Action</th>
                                <th>Updated By</th>
                            </tr>
                        </thead>
                        <tbody>
                            {walletData.recharges.map((recharge, i) => (
                                <tr key={recharge._id || recharge.id || i}>
                                    <td>{new Date(recharge.updatedAt || recharge.updated_at).toLocaleString()}</td>
                                    <td style={{ fontWeight: 700, color: '#10b981' }}>+₹{recharge.amountAdded || recharge.amount_added}</td>
                                    <td>
                                        <span className={`badge ${recharge.action === 'add' ? 'badge-success' : 'badge-info'}`}>
                                            {recharge.action === 'add' ? 'Added' : 'Updated'}
                                        </span>
                                    </td>
                                    <td>{recharge.updatedByAdmin?.name || recharge.admin_name || 'Admin'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Purchase History */}
            <div className="content-card">
                <h3>🛒 Purchase History</h3>
                {walletData.purchases.length === 0 ? (
                    <p style={{ color: '#64748b', fontStyle: 'italic', padding: '10px' }}>No purchase history.</p>
                ) : (
                    <table className="styled-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Amount</th>
                                <th>Balance After</th>
                            </tr>
                        </thead>
                        <tbody>
                            {walletData.purchases.map((purchase, i) => (
                                <tr key={purchase._id || purchase.id || i}>
                                    <td>{new Date(purchase.issuedAt || purchase.issued_at).toLocaleString()}</td>
                                    <td>{purchase.productId?.name || purchase.product_name || 'N/A'}</td>
                                    <td>{purchase.quantity}</td>
                                    <td style={{ fontWeight: 700, color: '#ef4444' }}>-₹{purchase.amount}</td>
                                    <td>₹{purchase.balanceAfter || purchase.balance_after}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default WalletHistory;
