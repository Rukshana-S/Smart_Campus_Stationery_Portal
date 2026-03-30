import { useEffect, useState } from 'react';
import api from '../services/api';

const FailedAttempts = () => {
    const [failedAttempts, setFailedAttempts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFailedAttempts = async () => {
            try {
                const { data } = await api.get('/requests/failed-attempts');
                setFailedAttempts(data);
            } catch (error) {
                console.error('Error fetching failed attempts:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchFailedAttempts();
    }, []);

    if (loading) {
        return <div className="container" style={{ marginTop: '30px' }}>Loading...</div>;
    }

    return (
        <div className="container" style={{ marginTop: '30px', marginBottom: '50px' }}>
            <h2>Failed Purchase Attempts (Insufficient Balance)</h2>
            <p style={{ color: '#6b7280', marginBottom: '20px' }}>
                Students who tried to purchase but had insufficient wallet balance
            </p>

            {failedAttempts.length === 0 ? (
                <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
                    <p style={{ color: '#6b7280' }}>No failed purchase attempts recorded.</p>
                </div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Date/Time</th>
                                <th>Student</th>
                                <th>Product</th>
                                <th>Qty</th>
                                <th>Required</th>
                                <th>Balance</th>
                                <th>Shortage</th>
                            </tr>
                        </thead>
                        <tbody>
                            {failedAttempts.map((attempt, i) => (
                                <tr key={attempt._id || attempt.id || i}>
                                    <td>{new Date(attempt.attemptedAt || attempt.attempted_at).toLocaleString()}</td>
                                    <td>
                                        <div>{attempt.studentId?.name || attempt.student_name || 'N/A'}</div>
                                        <small style={{ color: '#6b7280' }}>{attempt.studentId?.email || attempt.student_email}</small>
                                    </td>
                                    <td>{attempt.productId?.name || attempt.item_name || 'N/A'}</td>
                                    <td>{attempt.quantity}</td>
                                    <td style={{ fontWeight: 'bold' }}>₹{attempt.requiredAmount || attempt.required_amount}</td>
                                    <td style={{ color: '#ef4444' }}>₹{attempt.studentBalance || attempt.student_balance}</td>
                                    <td style={{ fontWeight: 'bold', color: '#dc2626' }}>₹{attempt.shortage}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default FailedAttempts;
