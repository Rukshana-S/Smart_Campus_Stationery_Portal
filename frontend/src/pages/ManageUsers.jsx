import { useEffect, useState } from 'react';
import api from '../services/api';

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('name');

    const fetchUsers = async () => {
        try {
            const { data } = await api.get('/users');
            setUsers(data.filter(u => u.role === 'student'));
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        const loadUsers = async () => {
            await fetchUsers();
        };
        loadUsers();
    }, []);

    let filteredUsers = users.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.department?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filteredUsers = [...filteredUsers].sort((a, b) => {
        if (sortBy === 'department') return (a.department || '').localeCompare(b.department || '');
        if (sortBy === 'balance') return (b.idCardBalance ?? b.balance ?? 0) - (a.idCardBalance ?? a.balance ?? 0);
        return a.name.localeCompare(b.name);
    });

    return (
        <div className="container" style={{ marginTop: '30px' }}>
            <h1>Users List</h1>
            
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

            <table className="table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>ID Number</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Department</th>
                        <th>Current Balance</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredUsers.map((user, index) => {
                        const uid     = user._id || user.id;
                        const balance = user.idCardBalance ?? user.balance ?? 0;
                        return (
                            <tr key={uid}>
                                <td>{index + 1}</td>
                                <td style={{ fontFamily: 'monospace' }}>#{String(uid).slice(-8).toUpperCase()}</td>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>{user.department || '-'}</td>
                                <td style={{ fontWeight: 'bold', color: '#166534' }}>₹{balance}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};

export default ManageUsers;
