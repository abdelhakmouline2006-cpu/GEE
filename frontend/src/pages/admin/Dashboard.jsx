import { Routes, Route } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import AdminHome from './Home';
import EnvoyerMontant from './EnvoyerMontant';
import Soumissions from './Soumissions';
import Historique from './Historique';
import Messages from './Messages';
import Utilisateurs from './Utilisateurs';

export default function AdminDashboard() {
    return (
        <div style={{ display: 'flex' }}>
            <AdminSidebar />
            <div style={{ marginLeft: '250px', flex: 1, minHeight: '100vh', background: '#f5f6fa' }}>
                <Routes>
                    <Route path="/" element={<AdminHome />} />
                    <Route path="/envoyer" element={<EnvoyerMontant />} />
                    <Route path="/soumissions" element={<Soumissions />} />
                    <Route path="/historique" element={<Historique />} />
                    <Route path="/messages" element={<Messages />} />
                    <Route path="/utilisateurs" element={<Utilisateurs />} />
                </Routes>
            </div>
        </div>
    );
}