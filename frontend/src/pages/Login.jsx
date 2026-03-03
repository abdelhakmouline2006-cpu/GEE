import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const user = await login(email, password);
            if (user.role === 'admin') navigate('/admin');
            else if (user.role === 'region') navigate('/region');
            else if (user.role === 'site') navigate('/site');
        } catch {
            setError('Email ou mot de passe incorrect');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            {/* Animated background */}
            <div style={styles.bg}>
                <div style={styles.blob1} />
                <div style={styles.blob2} />
                <div style={styles.blob3} />
            </div>

            <div style={styles.card}>
                {/* Left panel */}
                <div style={styles.leftPanel}>
                    <div style={styles.leftContent}>
                        <div style={styles.logoMark}>
                            <div style={styles.logoInner}>G</div>
                        </div>
                        <h1 style={styles.appName}>GEE</h1>
                        <p style={styles.appFull}>Gestion Eau & Électricité</p>
                        <div style={styles.divider} />
                        <div style={styles.stats}>
                            <div style={styles.stat}>
                                <div style={styles.statNum}>3</div>
                                <div style={styles.statDesc}>Niveaux de gestion</div>
                            </div>
                            <div style={styles.statSep} />
                            <div style={styles.stat}>
                                <div style={styles.statNum}>2</div>
                                <div style={styles.statDesc}>Types de ressources</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right panel */}
                <div style={styles.rightPanel}>
                    <div style={styles.formWrap}>
                        <h2 style={styles.formTitle}>Connexion</h2>
                        <p style={styles.formSub}>Accédez à votre espace de gestion</p>

                        {error && (
                            <div style={styles.errorBox}>
                                <span style={styles.errorDot} />
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} style={styles.form}>
                            <div style={styles.field}>
                                <label style={styles.label}>Adresse email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    style={styles.input}
                                    placeholder="exemple@domaine.com"
                                    required
                                />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Mot de passe</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    style={styles.input}
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                            <button type="submit" style={styles.btn} disabled={loading}>
                                <span>{loading ? 'Connexion...' : 'Se connecter'}</span>
                                {!loading && <span style={styles.btnArrow}>→</span>}
                            </button>
                        </form>

                        <div style={styles.footer}>
                            Plateforme de gestion des ressources hydrauliques et énergétiques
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
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f0f4f8',
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        position: 'relative',
        overflow: 'hidden',
    },
    bg: {
        position: 'absolute',
        inset: 0,
        zIndex: 0,
    },
    blob1: {
        position: 'absolute',
        width: '600px',
        height: '600px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(2,136,209,0.12) 0%, transparent 70%)',
        top: '-200px',
        left: '-200px',
    },
    blob2: {
        position: 'absolute',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(245,127,23,0.10) 0%, transparent 70%)',
        bottom: '-150px',
        right: '-100px',
    },
    blob3: {
        position: 'absolute',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(56,142,60,0.08) 0%, transparent 70%)',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
    },
    card: {
        display: 'flex',
        width: '900px',
        maxWidth: '95vw',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: '0 24px 80px rgba(0,0,0,0.12)',
        zIndex: 1,
        position: 'relative',
    },
    leftPanel: {
        width: '340px',
        background: 'linear-gradient(160deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 40px',
        flexShrink: 0,
    },
    leftContent: {
        textAlign: 'center',
        color: 'white',
    },
    logoMark: {
        width: '64px',
        height: '64px',
        borderRadius: '16px',
        background: 'rgba(255,255,255,0.1)',
        border: '1px solid rgba(255,255,255,0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 20px',
        backdropFilter: 'blur(10px)',
    },
    logoInner: {
        fontSize: '28px',
        fontWeight: '800',
        color: 'white',
        fontStyle: 'italic',
    },
    appName: {
        fontSize: '36px',
        fontWeight: '800',
        color: 'white',
        letterSpacing: '4px',
        margin: '0 0 8px 0',
    },
    appFull: {
        fontSize: '13px',
        color: 'rgba(255,255,255,0.5)',
        letterSpacing: '0.5px',
        margin: 0,
    },
    divider: {
        width: '40px',
        height: '2px',
        background: 'rgba(255,255,255,0.15)',
        margin: '28px auto',
    },
    stats: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '20px',
    },
    stat: {
        textAlign: 'center',
    },
    statNum: {
        fontSize: '28px',
        fontWeight: '700',
        color: 'white',
    },
    statDesc: {
        fontSize: '11px',
        color: 'rgba(255,255,255,0.45)',
        marginTop: '2px',
        lineHeight: 1.3,
    },
    statSep: {
        width: '1px',
        height: '40px',
        background: 'rgba(255,255,255,0.15)',
    },
    rightPanel: {
        flex: 1,
        background: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px',
    },
    formWrap: {
        width: '100%',
        maxWidth: '340px',
    },
    formTitle: {
        fontSize: '26px',
        fontWeight: '700',
        color: '#111',
        margin: '0 0 6px 0',
    },
    formSub: {
        fontSize: '14px',
        color: '#999',
        margin: '0 0 32px 0',
    },
    errorBox: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        background: '#fff5f5',
        border: '1px solid #fed7d7',
        color: '#c53030',
        padding: '12px 16px',
        borderRadius: '8px',
        fontSize: '14px',
        marginBottom: '20px',
    },
    errorDot: {
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        background: '#c53030',
        flexShrink: 0,
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
    },
    field: {
        display: 'flex',
        flexDirection: 'column',
        gap: '7px',
    },
    label: {
        fontSize: '11px',
        fontWeight: '700',
        color: '#aaa',
        textTransform: 'uppercase',
        letterSpacing: '0.8px',
    },
    input: {
        padding: '12px 16px',
        borderRadius: '8px',
        border: '1.5px solid #e8e8e8',
        fontSize: '14px',
        color: '#111',
        outline: 'none',
        background: '#fafafa',
        transition: 'border 0.2s',
    },
    btn: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 20px',
        background: '#0f2027',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '15px',
        fontWeight: '600',
        cursor: 'pointer',
        marginTop: '8px',
        letterSpacing: '0.2px',
    },
    btnArrow: {
        fontSize: '18px',
        opacity: 0.7,
    },
    footer: {
        marginTop: '32px',
        fontSize: '12px',
        color: '#bbb',
        lineHeight: 1.5,
        textAlign: 'center',
    },
};