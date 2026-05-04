import { useEffect, useState } from 'react';
import api from '../services/api';

const AdminRequests = () => {
    const [requests, setRequests] = useState([]);
    const [showDeadlineModal, setShowDeadlineModal] = useState(false);
    const [deadline, setDeadline] = useState('');
    const [selectedRequest, setSelectedRequest] = useState(null);

    const fetchRequests = async () => {
        try {
            const { data } = await api.get('/requests');
            setRequests(data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        const loadRequests = async () => {
            await fetchRequests();
        };
        loadRequests();
    }, []);

    const handleApproveClick = (request) => {
        setSelectedRequest(request);
        setShowDeadlineModal(true);
    };

    const handleSubmitDeadline = async () => {
        if (!deadline) {
            alert('Please select a deadline');
            return;
        }
        console.log('Selected Deadline:', deadline);
        console.log('Request ID:', selectedRequest?.id || selectedRequest?._id);
        const id = selectedRequest?.id || selectedRequest?._id;
        try {
            await api.put(`/requests/${id}/approve`, { pickupDeadline: deadline });
            alert('Request Approved!');
            setShowDeadlineModal(false);
            setDeadline('');
            setSelectedRequest(null);
            fetchRequests();
        } catch (error) {
            alert(error.response?.data?.message || 'Error approving');
        }
    };

    const handleCancelDeadline = () => {
        setShowDeadlineModal(false);
        setDeadline('');
        setSelectedRequest(null);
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
        const status = newStatus.toLowerCase();
        if (status === 'approved') {
            const req = requests.find(r => (r.id || r._id) === id);
            if (req) handleApproveClick(req);
            return;
        }
        if (status === 'issued') {
            handleIssue(id);
            return;
        }
        try {
            await api.put(`/requests/${id}/status`, { status });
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
                                        value={req.status?.toLowerCase()}
                                        onChange={(e) => handleStatusChange(key, e.target.value)}
                                        className="form-control"
                                        style={{
                                            padding: '5px 8px',
                                            fontSize: '0.9em',
                                            borderRadius: '6px',
                                            border: '1px solid #cbd5e1',
                                            WebkitAppearance: 'none',
                                            MozAppearance: 'none',
                                            appearance: 'none',
                                            background: '#f8fafc',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="approved">Approved</option>
                                        <option value="rejected">Rejected</option>
                                        <option value="issued">Issued</option>
                                        <option value="completed">Completed</option>
                                    </select>
                                </td>
                                <td style={{ color: '#64748b' }}>{date ? new Date(date).toLocaleDateString() : 'N/A'}</td>
                                <td>
                                    {req.status?.toLowerCase() === 'pending' && (
                                        <button className="btn btn-sm btn-primary" onClick={() => handleApproveClick(req)}>Approve</button>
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
            {showDeadlineModal && (
                <div style={{
                    position: 'fixed', inset: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: '#fff', borderRadius: '10px',
                        padding: '30px', minWidth: '320px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
                    }}>
                        <h3 style={{ marginBottom: '16px' }}>Enter Pickup Deadline</h3>
                        <input
                            type="datetime-local"
                            value={deadline}
                            onChange={(e) => setDeadline(e.target.value)}
                            style={{
                                width: '100%', padding: '8px',
                                borderRadius: '6px', border: '1px solid #cbd5e1',
                                fontSize: '1rem', marginBottom: '20px'
                            }}
                        />
                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                            <button className="btn btn-sm" onClick={handleCancelDeadline}
                                style={{ background: '#e2e8f0', color: '#334155' }}>Cancel</button>
                            <button className="btn btn-sm btn-primary" onClick={handleSubmitDeadline}>OK</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminRequests;
