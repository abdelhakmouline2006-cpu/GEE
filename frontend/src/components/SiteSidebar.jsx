import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const menuItems = [
    { path: '/site/eau', label: 'Eau', icon: '◈' },
    { path: '/site/electricite', label: 'Électricité', icon: '◉' },
    { path: '/site/messages', label: 'Messages', icon: '✉' },
    { path: '/site/notifications', label: 'Notifications', icon: '◎' },
];

export default function SiteSidebar() {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout, user } = useAuth();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div style={styles.sidebar}>
            <div style={styles.brand}>
                <div style={styles.brandLogo}>GEE</div>
                <div style={styles.brandSub}>Site</div>
            </div>

            <div style={styles.userCard}>
                <div style={styles.userAvatar}>{user?.nom?.charAt(0).toUpperCase()}</div>
                <div>
                    <div style={styles.userName}>{user?.nom}</div>
                    <div style={styles.userRole}>Responsable Site</div>
                </div>
            </div>

            <nav style={styles.nav}>
                <div style={styles.navSection}>NAVIGATION</div>
                {menuItems.map(item => {
                    const isActive = location.pathname.startsWith(item.path);
                    return (
                        <button key={item.path} onClick={() => navigate(item.path)}
                            style={{ ...styles.navItem, ...(isActive ? styles.navActive : {}) }}>
                            <span style={styles.navIcon}>{item.icon}</span>
                            {item.label}
                        </button>
                    );
                })}
            </nav>

            <button onClick={handleLogout} style={styles.logout}>Déconnexion</button>
        </div>
    );
}

const styles = {
    sidebar: {
        width: '240px', minHeight: '100vh', background: '#0f1923',
        display: 'flex', flexDirection: 'column', position: 'fixed',
        left: 0, top: 0, bottom: 0,
        fontFamily: "'Segoe UI', system-ui, sans-serif",
    },
    brand: { padding: '28px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' },
    brandLogo: { fontSize: '22px', fontWeight: '800', color: 'white', letterSpacing: '2px' },
    brandSub: { fontSize: '11px', color: 'rgba(255,255,255,0.35)', letterSpacing: '1px', textTransform: 'uppercase', marginTop: '2px' },
    userCard: { display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)' },
    userAvatar: { width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #4fc3f7, #0288d1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '15px', flexShrink: 0 },
    userName: { color: 'white', fontWeight: '600', fontSize: '13px' },
    userRole: { color: 'rgba(255,255,255,0.4)', fontSize: '11px', marginTop: '1px' },
    nav: { flex: 1, padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '2px' },
    navSection: { fontSize: '10px', fontWeight: '700', color: 'rgba(255,255,255,0.25)', letterSpacing: '1.5px', padding: '0 12px', marginBottom: '8px' },
    navItem: { display: 'flex', alignItems: 'center', gap: '10px', background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.55)', padding: '10px 12px', borderRadius: '6px', cursor: 'pointer', textAlign: 'left', fontSize: '13.5px', fontWeight: '500', width: '100%' },
    navActive: { background: 'rgba(79,195,247,0.12)', color: '#4fc3f7', fontWeight: '600' },
    navIcon: { fontSize: '14px', width: '18px', textAlign: 'center', opacity: 0.7 },
    logout: { margin: '12px', padding: '11px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', color: 'rgba(255,255,255,0.45)', cursor: 'pointer', fontSize: '13px' },
};