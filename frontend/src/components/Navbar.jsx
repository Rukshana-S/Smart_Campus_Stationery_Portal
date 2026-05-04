import { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Hide navbar on login and register pages
    const isAuthPage = location.pathname === '/login' || location.pathname === '/register' || location.pathname === '/admin/login';

    return (
        <nav className="navbar">
            <Link to="/" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Smart Campus Stationery Portal</Link>
            {!isAuthPage && (
                <div className="nav-links">
                {user ? (
                    <>
                        {user.role === 'student' && (
                            <>
                                <Link to="/products">Products</Link>
                                <Link to="/my-requests">My Requests</Link>
                                <Link to="/wallet-history">Wallet</Link>
                                <span className="balance-pill">
                                    Bal: ₹{user.balance}
                                </span>
                            </>
                        )}
                        {user.role === 'stationeryAdmin' && (
                            <>
                                <Link to="/admin/stationery-dashboard">Dashboard</Link>
                                <Link to="/admin/inventory">Inventory</Link>
                                <Link to="/admin/requests">Requests</Link>
                                <Link to="/admin/categories">Categories</Link>
                                <Link to="/admin/failed-attempts">Failed Attempts</Link>
                            </>
                        )}
                        {user.role === 'amenityAdmin' && (
                            <>
                                <Link to="/admin/amenity-dashboard">Dashboard</Link>
                                <Link to="/admin/balance">Manage Balance</Link>
                                <Link to="/admin/users">Users List</Link>
                            </>
                        )}
                        <button
                            onClick={handleLogout}
                            style={{ background: 'transparent', border: '1px solid white', color: 'white', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}
                        >
                            Logout
                        </button>
                        {user.role === 'student' && (
                            <Link
                                to="/profile"
                                style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.4)', color: 'white', padding: '4px 10px', borderRadius: '4px', fontWeight: 600 }}
                            >
                                👤 {(user.name || 'Profile')[0].toUpperCase()}
                            </Link>
                        )}
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Register</Link>
                    </>
                )}
            </div>
            )}
        </nav>
    );
};

export default Navbar;
