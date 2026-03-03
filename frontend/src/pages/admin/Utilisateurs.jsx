import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Utilisateurs() {
    const [regions, setRegions] = useState([]);
    const [sites, setSites] = useState([]);
    const [activeTab, setActiveTab] = useState('users');
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const [userForm, setUserForm] = useState({ nom: '', email: '', password: '', role: 'site', region_id: '', site_id: '' });
    const [regionForm, setRegionForm] = useState({ nom: '' });
    const [siteForm, setSiteForm] = useState({ nom: '', region_id: '' });

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        const [r, s] = await Promise.all([api.get('/admin/regions'), api.get('/admin/sites')]);
        setRegions(r.data);
        setSites(s.data);
    };

    const handleUser = async (e) => {
        e.preventDefault();
        setLoading(true); setError(''); setSuccess('');
        try {
            await api.post('/admin/utilisateurs', { ...userForm, region_id: userForm.region_id || null, site_id: userForm.site_id || null });
            setSuccess('Utilisateur créé!');
            setUserForm({ nom: '', email: '', password: '', role: 'site', region_id: '', site_id: '' });
        } catch (err) { setError(err.response?.data?.message || 'Erreur.'); }
        finally { setLoading(false); }
    };

    const handleRegion = async (e) => {
        e.preventDefault();
        setLoading(true); setError(''); setSuccess('');
        try {
            await api.post('/admin/regions', regionForm);
            setSuccess('Région créée!');
            setRegionForm({ nom: '' });
            fetchData();
        } catch (err) { setError('Erreur.'); }
        finally { setLoading(false); }
    };

    const handleSite = async (e) => {
        e.preventDefault();
        setLoading(true); setError(''); setSuccess('');
        try {
            await api.post('/admin/sites', siteForm);
            setSuccess('Site créé!');
            setSiteForm({ nom: '', region_id: '' });
            fetchData();
        } catch (err) { setError('Erreur.'); }
        finally { setLoading(false); }
    };

    const tabs = [
        { key: 'users', label: '👤 Utilisateurs' },
        { key: 'regions', label: '🗺️ Régions' },
        { key: 'sites', label: '📍 Sites' },
    ];

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>⚙️ Gestion</h1>
            <p style={styles.subtitle}>Gérer les utilisateurs, régions et sites</p>

            {success && <div style={styles.success}>{success}</div>}
            {error && <div style={styles.error}>{error}</div>}

            <div style={styles.tabs}>
                {tabs.map(t => (
                    <button key={t.key} onClick={() => setActiveTab(t.key)}
                        style={{ ...styles.tab, ...(activeTab === t.key ? styles.tabActive : {}) }}>
                        {t.label}
                    </button>
                ))}
            </div>

            {activeTab === 'users' && (
                <div style={styles.card}>
                    <h3 style={styles.cardTitle}>Créer un utilisateur</h3>
                    <form onSubmit={handleUser} style={styles.form}>
                        <div style={styles.row}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Nom</label>
                                <input value={userForm.nom} onChange={e => setUserForm({ ...userForm, nom: e.target.value })} style={styles.input} placeholder="Nom..." required />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Email</label>
                                <input type="email" value={userForm.email} onChange={e => setUserForm({ ...userForm, email: e.target.value })} style={styles.input} placeholder="email@..." required />
                            </div>
                        </div>
                        <div style={styles.row}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Mot de passe</label>
                                <input type="password" value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} style={styles.input} placeholder="••••••" required />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Rôle</label>
                                <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value, region_id: '', site_id: '' })} style={styles.input}>
                                    <option value="admin">Admin</option>
                                    <option value="region">Région</option>
                                    <option value="site">Site</option>
                                </select>
                            </div>
                        </div>
                        {userForm.role === 'region' && (
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Région</label>
                                <select value={userForm.region_id} onChange={e => setUserForm({ ...userForm, region_id: e.target.value })} style={styles.input}>
                                    <option value="">-- Sélectionner --</option>
                                    {regions.map(r => <option key={r.id} value={r.id}>{r.nom}</option>)}
                                </select>
                            </div>
                        )}
                        {userForm.role === 'site' && (
                            <div style={styles.row}>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Région</label>
                                    <select value={userForm.region_id} onChange={e => setUserForm({ ...userForm, region_id: e.target.value, site_id: '' })} style={styles.input}>
                                        <option value="">-- Sélectionner --</option>
                                        {regions.map(r => <option key={r.id} value={r.id}>{r.nom}</option>)}
                                    </select>
                                </div>
                                <div style={styles.inputGroup}>
                                    <label style={styles.label}>Site</label>
                                    <select value={userForm.site_id} onChange={e => setUserForm({ ...userForm, site_id: e.target.value })} style={styles.input}>
                                        <option value="">-- Sélectionner --</option>
                                        {sites.filter(s => !userForm.region_id || s.region_id === parseInt(userForm.region_id)).map(s => <option key={s.id} value={s.id}>{s.nom}</option>)}
                                    </select>
                                </div>
                            </div>
                        )}
                        <button type="submit" style={styles.button} disabled={loading}>{loading ? 'Création...' : '✅ Créer'}</button>
                    </form>
                </div>
            )}

            {activeTab === 'regions' && (
                <div style={styles.layout}>
                    <div style={styles.card}>
                        <h3 style={styles.cardTitle}>Ajouter une région</h3>
                        <form onSubmit={handleRegion} style={styles.form}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Nom de la région</label>
                                <input value={regionForm.nom} onChange={e => setRegionForm({ nom: e.target.value })} style={styles.input} placeholder="Ex: Region Rabat..." required />
                            </div>
                            <button type="submit" style={styles.button} disabled={loading}>{loading ? '...' : '✅ Ajouter'}</button>
                        </form>
                    </div>
                    <div style={styles.card}>
                        <h3 style={styles.cardTitle}>Régions existantes</h3>
                        <div style={styles.list}>
                            {regions.map(r => (
                                <div key={r.id} style={styles.listItem}>
                                    🗺️ {r.nom} <span style={styles.badge}>{r.sites?.length || 0} sites</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'sites' && (
                <div style={styles.layout}>
                    <div style={styles.card}>
                        <h3 style={styles.cardTitle}>Ajouter un site</h3>
                        <form onSubmit={handleSite} style={styles.form}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Nom du site</label>
                                <input value={siteForm.nom} onChange={e => setSiteForm({ ...siteForm, nom: e.target.value })} style={styles.input} placeholder="Ex: Site Hay Riad..." required />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Région</label>
                                <select value={siteForm.region_id} onChange={e => setSiteForm({ ...siteForm, region_id: e.target.value })} style={styles.input} required>
                                    <option value="">-- Sélectionner une région --</option>
                                    {regions.map(r => <option key={r.id} value={r.id}>{r.nom}</option>)}
                                </select>
                            </div>
                            <button type="submit" style={styles.button} disabled={loading}>{loading ? '...' : '✅ Ajouter'}</button>
                        </form>
                    </div>
                    <div style={styles.card}>
                        <h3 style={styles.cardTitle}>Sites existants</h3>
                        <div style={styles.list}>
                            {sites.map(s => (
                                <div key={s.id} style={styles.listItem}>
                                    📍 {s.nom} <span style={styles.badge}>{s.region?.nom}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: { padding: '32px' },
    title: { fontSize: '28px', fontWeight: '700', color: '#1a1a1a', margin: '0 0 8px 0' },
    subtitle: { color: '#666', marginBottom: '24px' },
    success: { background: '#e8f5e9', color: '#2e7d32', padding: '12px', borderRadius: '8px', marginBottom: '16px' },
    error: { background: '#ffebee', color: '#c62828', padding: '12px', borderRadius: '8px', marginBottom: '16px' },
    tabs: { display: 'flex', gap: '8px', marginBottom: '24px' },
    tab: { padding: '10px 20px', borderRadius: '8px', border: '1.5px solid #ddd', background: 'white', cursor: 'pointer', fontWeight: '600', fontSize: '14px' },
    tabActive: { background: '#1a73e8', color: 'white', border: '1.5px solid #1a73e8' },
    layout: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' },
    card: { background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', marginBottom: '24px' },
    cardTitle: { fontSize: '16px', fontWeight: '700', marginBottom: '20px' },
    form: { display: 'flex', flexDirection: 'column', gap: '16px' },
    row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
    inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontWeight: '600', fontSize: '14px', color: '#333' },
    input: { padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #ddd', fontSize: '14px' },
    button: { padding: '12px', background: 'linear-gradient(135deg, #1a73e8, #0d47a1)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' },
    list: { display: 'flex', flexDirection: 'column', gap: '8px' },
    listItem: { padding: '10px 14px', background: '#f5f6fa', borderRadius: '8px', fontSize: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    badge: { background: '#e3f2fd', color: '#1565c0', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
};