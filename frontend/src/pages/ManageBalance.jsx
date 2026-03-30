import { useEffect, useState } from 'react';
import api from '../services/api';

const ManageBalance = () => {
    const [users, setUsers] = useState([]);
    const [logs, setLogs] = useState([]);
    const [amountInputs, setAmountInputs] = useState({});
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('add');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('name');
    const [timeFilter, setTimeFilter] = useState('all');

    // Fetch Data
    const fetchData = async () => {
        setLoading(true);
        try {
            const [usersRes, logsRes] = await Promise.all([
                api.get('/users'),
                api.get('/balance/logs')
            ]);
            setUsers(usersRes.data.filter(u => u.role === 'student'));
            setLogs(logsRes.data);
        } catch (error) {
            console.error("Error fetching data:", error);
            alert("Failed to load data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleInputChange = (userId, value) => {
        setAmountInputs(prev => ({ ...prev, [userId]: value }));
    };

    const handleAction = async (userId, actionType) => {
        const amount = amountInputs[userId];
        if (!amount || isNaN(amount) || Number(amount) < 0) {
            alert("Please enter a valid amount.");
            return;
        }

        // Confirm for 'SET' (Update) action
        if (actionType === 'update') {
            if (!window.confirm(`Are you sure you want to SET the balance to ₹${amount}? This overrides the current balance.`)) {
                return;
            }
        }

        try {
            const endpoint = actionType === 'add' ? '/balance/add' : '/balance/update';
            // Use POST for add, PUT for update (based on latest backend spec)
            // Ideally stick to semantic methods. My updateBalance is PUT. addBalance is POST.
            const method = actionType === 'add' ? 'post' : 'put';

            await api[method](endpoint, {
                studentId: userId,
                amount: Number(amount)
            });

            alert(`Balance ${actionType === 'add' ? 'Added' : 'Updated'} Successfully!`);
            setAmountInputs(prev => ({ ...prev, [userId]: '' })); // Clear input
            fetchData(); // Refresh data

        } catch (error) {
            console.error("Transaction Error:", error);
            const msg = error.response?.data?.message || "Transaction failed";
            alert(`Error: ${msg}`);
        }
    };

    if (loading && users.length === 0) return <div className="container mt-4">Loading...</div>;

    let filteredUsers = users.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.department?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filteredUsers = [...filteredUsers].sort((a, b) => {
        if (sortBy === 'department') return (a.department || '').localeCompare(b.department || '');
        if (sortBy === 'balance') return b.idCardBalance - a.idCardBalance;
        return a.name.localeCompare(b.name);
    });

    // Filter logs by time
    const now = new Date();
    let filteredLogs = logs;
    if (timeFilter === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filteredLogs = logs.filter(log => new Date(log.updatedAt) >= weekAgo);
    } else if (timeFilter === 'month') {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        filteredLogs = logs.filter(log => new Date(log.updatedAt) >= monthAgo);
    } else if (timeFilter === 'year') {
        const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        filteredLogs = logs.filter(log => new Date(log.updatedAt) >= yearAgo);
    }

    const totalAmount = filteredLogs.reduce((sum, log) => sum + parseFloat(log.amountAdded || log.amount_added || 0), 0);

    return (
        <div className="container" style={{ marginTop: '30px', paddingBottom: '50px' }}>

            <h2 style={{ color: '#111827', fontWeight: 'bold', marginBottom: '20px' }}>Manage Student Balances</h2>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                <button
                    className={`btn ${activeTab === 'add' ? 'btn-primary' : ''}`}
                    onClick={() => setActiveTab('add')}
                    style={{
                        background: activeTab === 'add' ? '#1e40af' : '#f3f4f6',
                        color: activeTab === 'add' ? 'white' : '#374151',
                        border: 'none',
                        padding: '10px 24px',
                        borderRadius: '6px 6px 0 0',
                        fontWeight: '600'
                    }}
                >
                    MANAGE FUNDS
                </button>
                <button
                    className={`btn ${activeTab === 'logs' ? 'btn-primary' : ''}`}
                    onClick={() => setActiveTab('logs')}
                    style={{
                        background: activeTab === 'logs' ? '#1e40af' : '#f3f4f6',
                        color: activeTab === 'logs' ? 'white' : '#374151',
                        border: 'none',
                        padding: '10px 24px',
                        borderRadius: '6px 6px 0 0',
                        fontWeight: '600'
                    }}
                >
                    TRANSACTION LOGS
                </button>
            </div>

            {/* Content Area */}
            <div className="card shadow-md" style={{ borderRadius: '0 8px 8px 8px', borderTopLeftRadius: '0', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>

                {activeTab === 'add' ? (
                    <div>
                        <h4 style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '20px', color: '#1f2937' }}>Student List</h4>
                        
                        <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', alignItems: 'center' }}>
                            <input
                                type="text"
                                placeholder="Search by name, email, or department..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }}
                            />
                            <select 
                                value={sortBy} 
                                onChange={(e) => setSortBy(e.target.value)}
                                style={{ padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }}
                            >
                                <option value="name">Sort by Name</option>
                                <option value="department">Sort by Department</option>
                                <option value="balance">Sort by Balance</option>
                            </select>
                        </div>

                        <div className="table-responsive">
                            <table className="table" style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0' }}>
                                <thead>
                                    <tr style={{ background: '#1e3a8a', color: 'white' }}>
                                        <th style={{ padding: '16px', borderRadius: '8px 0 0 0' }}>#</th>
                                        <th style={{ padding: '16px' }}>ID Number</th>
                                        <th style={{ padding: '16px' }}>Student Name</th>
                                        <th style={{ padding: '16px' }}>Email</th>
                                        <th style={{ padding: '16px' }}>Current Balance</th>
                                        <th style={{ padding: '16px', borderRadius: '0 8px 0 0' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.map((user, index) => {
                                        const uid = user._id || user.id;
                                        const balance = user.idCardBalance ?? user.balance ?? 0;
                                        return (
                                        <tr key={uid} style={{ borderBottom: '1px solid #f3f4f6', background: index % 2 === 0 ? 'white' : '#f9fafb' }}>
                                            <td style={{ padding: '16px', color: '#6b7280' }}>{index + 1}</td>
                                            <td style={{ padding: '16px', color: '#6b7280', fontFamily: 'monospace' }}>#{String(uid).slice(-8).toUpperCase()}</td>
                                            <td style={{ padding: '16px', fontWeight: '500', color: '#4b5563' }}>{user.name}</td>
                                            <td style={{ padding: '16px', color: '#6b7280' }}>{user.email}</td>
                                            <td style={{ padding: '16px', fontWeight: 'bold', color: '#1f2937' }}>₹{balance}</td>
                                            <td style={{ padding: '16px' }}>
                                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                                    <input
                                                        type="number"
                                                        placeholder="Amount"
                                                        style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #d1d5db', width: '120px', background: '#f9fafb' }}
                                                        value={amountInputs[uid] || ''}
                                                        onChange={(e) => handleInputChange(uid, e.target.value)}
                                                    />
                                                    <button onClick={() => handleAction(uid, 'add')} style={{ background: '#e5e7eb', color: '#111827', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem' }}>ADD (+)</button>
                                                    <button onClick={() => handleAction(uid, 'update')} style={{ background: '#14b8a6', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '0.9rem' }}>SET (=)</button>
                                                </div>
                                            </td>
                                        </tr>
                                        );
                                    })}
                                    {filteredUsers.length === 0 && <tr><td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: '#6b7280' }}>No students found.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h4 style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#1f2937' }}>Recent Transactions</h4>
                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <select 
                                    value={timeFilter} 
                                    onChange={(e) => setTimeFilter(e.target.value)}
                                    style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #ddd' }}
                                >
                                    <option value="all">All Time</option>
                                    <option value="week">Last Week</option>
                                    <option value="month">Last Month</option>
                                    <option value="year">Last Year</option>
                                </select>
                                <div style={{ padding: '8px 16px', background: '#10b981', color: 'white', borderRadius: '6px', fontWeight: 'bold' }}>
                                    Total: ₹{totalAmount}
                                </div>
                            </div>
                        </div>
                        <div className="table-responsive">
                            <table className="table" style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0' }}>
                                <thead>
                                    <tr style={{ background: '#1e3a8a', color: 'white' }}>
                                        <th style={{ padding: '16px', borderRadius: '8px 0 0 0' }}>Date/Time</th>
                                        <th style={{ padding: '16px' }}>Student</th>
                                        <th style={{ padding: '16px' }}>Action</th>
                                        <th style={{ padding: '16px' }}>Amount</th>
                                        <th style={{ padding: '16px', borderRadius: '0 8px 0 0' }}>Admin</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredLogs.map((log, index) => (
                                        <tr key={log._id || log.id || index} style={{ borderBottom: '1px solid #f3f4f6', background: index % 2 === 0 ? 'white' : '#f9fafb' }}>
                                            <td style={{ padding: '16px', color: '#4b5563' }}>{new Date(log.updatedAt || log.updated_at).toLocaleString()}</td>
                                            <td style={{ padding: '16px', fontWeight: '500' }}>{log.studentId?.name || log.student_name || 'N/A'}</td>
                                            <td style={{ padding: '16px' }}>
                                                <span style={{
                                                    padding: '4px 8px',
                                                    borderRadius: '4px',
                                                    fontSize: '0.85rem',
                                                    fontWeight: '600',
                                                    background: log.action === 'add' ? '#dcfce7' : '#e0f2fe',
                                                    color: log.action === 'add' ? '#166534' : '#075985'
                                                }}>
                                                    {log.action === 'add' ? 'Added' : 'Updated'}
                                                </span>
                                            </td>
                                            <td style={{ padding: '16px', fontWeight: 'bold', color: '#1f2937' }}>₹{parseFloat(log.amountAdded || log.amount_added || 0)}</td>
                                            <td style={{ padding: '16px', color: '#6b7280' }}>{log.updatedByAdmin?.name || log.admin_name || 'Unknown'}</td>
                                        </tr>
                                    ))}
                                    {filteredLogs.length === 0 && <tr><td colSpan="5" style={{ padding: '20px', textAlign: 'center', color: '#6b7280' }}>No logs found.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManageBalance;
