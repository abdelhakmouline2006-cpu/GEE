import { Routes, Route } from 'react-router-dom';
import SiteSidebar from '../../components/SiteSidebar';
import SiteHome from './Home';
import Ressource from './Ressource';
import SiteMessages from './Messages';
import SiteNotifications from './Notifications';

function WithSidebar({ children }) {
    return (
        <div style={{ display: 'flex' }}>
            <SiteSidebar />
            <div style={{ marginLeft: '250px', flex: 1, minHeight: '100vh', background: '#f5f6fa' }}>
                {children}
            </div>
        </div>
    );
}

export default function SiteDashboard() {
    return (
        <Routes>
            <Route path="/" element={<SiteHome />} />
            <Route path="/eau" element={<WithSidebar><Ressource type="eau" /></WithSidebar>} />
            <Route path="/electricite" element={<WithSidebar><Ressource type="electricite" /></WithSidebar>} />
            <Route path="/messages" element={<WithSidebar><SiteMessages /></WithSidebar>} />
            <Route path="/notifications" element={<WithSidebar><SiteNotifications /></WithSidebar>} />
        </Routes>
    );
}