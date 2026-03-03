import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import RegionDashboard from './pages/region/Dashboard';
import SiteDashboard from './pages/site/Dashboard';

function PrivateRoute({ children, role }) {
    const { user, loading } = useAuth();
    if (loading) return <div>Chargement...</div>;
    if (!user) return <Navigate to="/login" />;
    if (role && user.role !== role) return <Navigate to="/login" />;
    return children;
}

export default function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/admin/*" element={
                <PrivateRoute role="admin">
                    <AdminDashboard />
                </PrivateRoute>
            } />
            <Route path="/region/*" element={
                <PrivateRoute role="region">
                    <RegionDashboard />
                </PrivateRoute>
            } />
            <Route path="/site/*" element={
                <PrivateRoute role="site">
                    <SiteDashboard />
                </PrivateRoute>
            } />
            <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
    );
}