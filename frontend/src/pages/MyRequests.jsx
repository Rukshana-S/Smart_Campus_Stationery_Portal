import { useEffect, useState } from 'react';
import api from '../services/api';

const MyRequests = () => {
    const [requests, setRequests] = useState([]);

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                const id = userInfo?._id || userInfo?.id;
                if (!id) return;
                const { data } = await api.get(`/requests/my?studentId=${id}`);
                setRequests(data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchRequests();
    }, []);

    const getStatusBadge = (status) => {
        const map = {
            pending:   <span className="badge badge-warning">Pending</span>,
            approved:  <span className="badge badge-success">Approved</span>,
            rejected:  <span className="badge badge-danger">Rejected</span>,
            issued:    <span className="badge badge-info">Issued</span>,
            completed: <span className="badge badge-success">Completed</span>
        };
        return map[status] || <span>{status}</span>;
    };

    return (
        <div className="container" style={{ marginTop: '30px' }}>
            <h2>My Requests</h2>
            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Qty</th>
                            <th>Total Price</th>
                            <th>Status</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {requests.map((req, index) => {
                            const name  = req.item_name || req.productId?.name || 'N/A';
                            const price = req.price || req.product_price || req.productId?.price || 0;
                            const date  = req.created_at || req.createdAt;
                            const key   = req.id || req._id || index;
                            return (
                                <tr key={key}>
                                    <td>{name}</td>
                                    <td>{req.quantity}</td>
                                    <td>₹{req.quantity * price}</td>
                                    <td>{getStatusBadge(req.status)}</td>
                                    <td>{new Date(date).toLocaleDateString()}</td>
                                </tr>
                            );
                        })}
                        {requests.length === 0 && (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center' }}>No requests found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MyRequests;
