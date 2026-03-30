import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const RoleBasedRedirect = () => {
    const { user, loading } = useContext(AuthContext);

    if (loading) return <div>Loading...</div>;

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role === 'student') {
        // Return the dashboard component directly for the root path
        // OR redirect to a dedicated route. Let's redirect to /student/dashboard to be clean.
        // But previously / was StudentDashboard. 
        // Let's keep / as the entry point.
        // If we want / to be "Home", we can return StudentDashboard here directly.
        // BUT, I need to import StudentDashboard.
        return <Navigate to="/student/dashboard" replace />;
    }

    if (user.role === 'stationeryAdmin') {
        return <Navigate to="/admin/stationery-dashboard" replace />;
    }

    if (user.role === 'amenityAdmin') {
        return <Navigate to="/admin/amenity-dashboard" replace />;
    }

    if (user.role === 'admin') {
        // Fallback if generic admin exists, though prompt implies only specific ones.
        // Or if 'admin' manages everything. Let's assume stationery dashboard for now or a main one.
        // But user requested separate.
        return <Navigate to="/admin/stationery-dashboard" replace />;
    }

    return <Navigate to="/login" replace />;
};

export default RoleBasedRedirect;
