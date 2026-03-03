import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function SiteHome() {
    const navigate = useNavigate();
    const { user } = useAuth();

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <div style={styles.headerBrand}>GEE</div>
                <div style={styles.headerUser}>{user?.nom}</div>
            </div>
            <div style={styles.content}>
                <h1 style={styles.title}>Sélectionnez un service</h1>
                <p style={styles.subtitle}>Gérez vos consommations et soumissions</p>
                <div style={styles.cards}>
                    <div style={styles.cardWater} onClick={() => navigate('/site/eau')}>
                        <div style={styles.cardInner}>
                            <div style={styles.cardTag}>HYDRAULIQUE</div>
                            <div style={styles.cardTitle}>Eau</div>
                            <div style={styles.cardDesc}>Soumissions et suivi de consommation d'eau</div>
                            <div style={styles.cardArrow}>→</div>
                        </div>
                    </div>
                    <div style={styles.cardElec} onClick={() => navigate('/site/electricite')}>
                        <div style={styles.cardInner}>
                            <div style={styles.cardTag}>ÉNERGÉTIQUE</div>
                            <div style={styles.cardTitle}>Électricité</div>
                            <div style={styles.cardDesc}>Soumissions et suivi de consommation électrique</div>
                            <div style={styles.cardArrow}>→</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: '100vh',
        background: '#0f1923',
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        display: 'flex',
        flexDirection: 'column',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '24px 48px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
    },
    headerBrand: {
        fontSize: '20px',
        fontWeight: '800',
        color: 'white',
        letterSpacing: '2px',
    },
    headerUser: {
        fontSize: '13px',
        color: 'rgba(255,255,255,0.5)',
    },
    content: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 48px',
    },
    title: {
        fontSize: '36px',
        fontWeight: '700',
        color: 'white',
        textAlign: 'center',
        margin: '0 0 12px 0',
    },
    subtitle: {
        fontSize: '15px',
        color: 'rgba(255,255,255,0.4)',
        textAlign: 'center',
        marginBottom: '56px',
    },
    cards: {
        display: 'flex',
        gap: '24px',
        width: '100%',
        maxWidth: '800px',
    },
    cardWater: {
        flex: 1,
        background: 'linear-gradient(135deg, #0288d1, #01579b)',
        borderRadius: '16px',
        cursor: 'pointer',
        overflow: 'hidden',
        transition: 'transform 0.2s, box-shadow 0.2s',
        boxShadow: '0 8px 32px rgba(2,136,209,0.3)',
    },
    cardElec: {
        flex: 1,
        background: 'linear-gradient(135deg, #f57f17, #e65100)',
        borderRadius: '16px',
        cursor: 'pointer',
        overflow: 'hidden',
        transition: 'transform 0.2s, box-shadow 0.2s',
        boxShadow: '0 8px 32px rgba(245,127,23,0.3)',
    },
    cardInner: {
        padding: '40px 36px',
    },
    cardTag: {
        fontSize: '10px',
        fontWeight: '700',
        letterSpacing: '2px',
        color: 'rgba(255,255,255,0.6)',
        marginBottom: '16px',
    },
    cardTitle: {
        fontSize: '32px',
        fontWeight: '700',
        color: 'white',
        marginBottom: '12px',
    },
    cardDesc: {
        fontSize: '14px',
        color: 'rgba(255,255,255,0.7)',
        lineHeight: 1.6,
        marginBottom: '32px',
    },
    cardArrow: {
        fontSize: '24px',
        color: 'rgba(255,255,255,0.8)',
        fontWeight: '300',
    },
};