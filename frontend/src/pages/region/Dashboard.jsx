import { Routes, Route } from 'react-router-dom';
import RegionSidebar from '../../components/RegionSidebar';
import RegionHome from './Home';
import RegionEnvoyerMontant from './EnvoyerMontant';
import RegionSoumissions from './Soumissions';
import RegionMessages from './Messages';

export default function RegionDashboard() {
    return (
        <div style={{ display: 'flex' }}>
            <RegionSidebar />
            <div style={{ marginLeft: '250px', flex: 1, minHeight: '100vh', background: '#f5f6fa' }}>
                <Routes>
                    <Route path="/" element={<RegionHome />} />
                    <Route path="/envoyer" element={<RegionEnvoyerMontant />} />
                    <Route path="/soumissions" element={<RegionSoumissions />} />
                    <Route path="/messages" element={<RegionMessages />} />
                </Routes>
            </div>
        </div>
    );
}