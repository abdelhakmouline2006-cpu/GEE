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
        } catch (err) {
            setError('Email ou mot de passe incorrect');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.left}>
                <div style={styles.leftContent}>
                    <div style={styles.brand}>GEE</div>
                    <h1 style={styles.tagline}>Gestion de l'Eau<br />& Électricité</h1>
                    <p style={styles.description}>
                        Plateforme centralisée de gestion et de suivi des ressources hydrauliques et énergétiques.
                    </p>
                    <div style={styles.features}>
                        <div style={styles.feature}>
                            <div style={styles.featureDot} />
                            <span>Suivi en temps réel</span>
                        </div>
                        <div style={styles.feature}>
                            <div style={styles.featureDot} />
                            <span>Gestion multi-niveaux</span>
                        </div>
                        <div style={styles.feature}>
                            <div style={styles.featureDot} />
                            <span>Validation des soumissions</span>
                        </div>
                    </div>
                </div>
            </div>

            <div style={styles.right}>
                <div style={styles.formBox}>
                    <div style={styles.formHeader}>
                        <h2 style={styles.formTitle}>Connexion</h2>
                        <p style={styles.formSubtitle}>Accédez à votre espace de gestion</p>
                    </div>

                    {error && <div style={styles.error}>{error}</div>}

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
                            {loading ? 'Connexion en cours...' : 'Se connecter'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: {
        display: 'flex',
        minHeight: '100vh',
        fontFamily: "'Segoe UI', system-ui, sans-serif",
    },
    left: {
        flex: 1,
        background: 'linear-gradient(160deg, #0f2027, #203a43, #2c5364)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px',
    },
    leftContent: {
        maxWidth: '420px',
        color: 'white',
    },
    brand: {
        fontSize: '13px',
        fontWeight: '700',
        letterSpacing: '4px',
        color: 'rgba(255,255,255,0.5)',
        marginBottom: '32px',
        textTransform: 'uppercase',
    },
    tagline: {
        fontSize: '42px',
        fontWeight: '700',
        lineHeight: 1.2,
        marginBottom: '20px',
        color: 'white',
    },
    description: {
        fontSize: '15px',
        color: 'rgba(255,255,255,0.6)',
        lineHeight: 1.7,
        marginBottom: '40px',
    },
    features: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
    },
    feature: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        color: 'rgba(255,255,255,0.8)',
        fontSize: '14px',
    },
    featureDot: {
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        background: '#4fc3f7',
        flexShrink: 0,
    },
    right: {
        width: '480px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f8f9fb',
        padding: '60px 48px',
    },
    formBox: {
        width: '100%',
    },
    formHeader: {
        marginBottom: '36px',
    },
    formTitle: {
        fontSize: '28px',
        fontWeight: '700',
        color: '#111',
        margin: '0 0 8px 0',
    },
    formSubtitle: {
        color: '#888',
        fontSize: '14px',
        margin: 0,
    },
    error: {
        background: '#fff0f0',
        border: '1px solid #ffd0d0',
        color: '#c0392b',
        padding: '12px 16px',
        borderRadius: '8px',
        fontSize: '14px',
        marginBottom: '20px',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
    },
    field: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
    },
    label: {
        fontSize: '13px',
        fontWeight: '600',
        color: '#444',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
    },
    input: {
        padding: '13px 16px',
        borderRadius: '8px',
        border: '1.5px solid #e0e0e0',
        fontSize: '15px',
        background: 'white',
        outline: 'none',
        color: '#111',
        transition: 'border 0.2s',
    },
    btn: {
        padding: '14px',
        background: '#0f2027',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontSize: '15px',
        fontWeight: '600',
        cursor: 'pointer',
        marginTop: '8px',
        letterSpacing: '0.3px',
    },
};