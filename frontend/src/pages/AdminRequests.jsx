import { useEffect, useState } from 'react';
import api from '../services/api';

const AdminRequests = () => {
    const [requests, setRequests] = useState([]);

    const fetchRequests = async () => {
        try {
            const { data } = await api.get('/requests');
            setRequests(data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => { fetchRequests(); }, []);

    const handleApprove = async (id) => {
        const deadline = prompt('Enter Pickup Deadline (YYYY-MM-DD HH:MM):', new Date().toISOString().slice(0, 16));
        if (!deadline) return;
        try {
            await api.put(`/requests/${id}/approve`, { pickupDeadline: deadline });
            alert('Request Approved!');
            fetchRequests();
        } catch (error) {
            alert(error.response?.data?.message || 'Error approving');
        }
    };

    const handleIssue = async (id) => {
        if (!window.confirm('Confirm Issue? This will deduct stock and student balance.')) return;
        try {
            await api.put(`/requests/${id}/issue`);
            alert('Item Issued Successfully!');
            fetchRequests();
        } catch (error) {
            alert(error.response?.data?.message || 'Error issuing item');
        }
    };

    const handleStatusChange = async (id, newStatus) => {
        try {
            // Always store lowercase for consistency
            await api.put(`/requests/${id}/status`, { status: newStatus.toLowerCase() });
            fetchRequests();
        } catch (error) {
            alert(error.response?.data?.message || 'Error updating status');
        }
    };

    return (
        <div className="container" style={{ marginTop: '30px' }}>
            <h2>Manage Requests</h2>
            <table className="table">
                <thead>
                    <tr>
                        <th>Student</th>
                        <th>Product</th>
                        <th>Qty</th>
                        <th>Cost</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {requests.map((req) => {
                        const key         = req.id || req._id;
                        const studentName = req.student_name || req.studentId?.name || 'N/A';
                        const studentId   = req.user_id || req.studentId?._id || '';
                        const itemName    = req.item_name || req.productId?.name || 'N/A';
                        const price       = req.price || req.product_price || req.productId?.price || 0;
                        const date        = req.created_at || req.createdAt;
                        return (
                            <tr key={key}>
                                <td>
                                    <div style={{ fontWeight: 500 }}>{studentName}</div>
                                    {studentId && <small style={{ color: '#64748b' }}>ID: {studentId}</small>}
                                </td>
                                <td>{itemName}</td>
                                <td>{req.quantity}</td>
                                <td>₹{req.quantity * price}</td>
                                <td>
                                    <select
                                        key={`sel-${key}`}
                                        value={req.status}
                                        onChange={(e) => handleStatusChange(key, e.target.value)}
                                        className="form-control"
                                        style={{ padding: '5px', fontSize: '0.9em' }}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="approved">Approved</option>
                                        <option value="rejected">Rejected</option>
                                        <option value="issued">Issued</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </td>
                                <td style={{ color: '#64748b' }}>{new Date(date).toLocaleDateString()}</td>
                                <td>
                                    {req.status?.toLowerCase() === 'pending' && (
                                        <button className="btn btn-sm btn-primary" onClick={() => handleApprove(key)}>Approve</button>
                                    )}
                                    {req.status?.toLowerCase() === 'approved' && (
                                        <button className="btn btn-sm btn-accent" onClick={() => handleIssue(key)}>Issue Item</button>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                    {requests.length === 0 && (
                        <tr><td colSpan="7" style={{ textAlign: 'center' }}>No requests found.</td></tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default AdminRequests;
