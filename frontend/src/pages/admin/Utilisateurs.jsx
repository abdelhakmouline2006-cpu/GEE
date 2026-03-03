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
        setRegions(r.data); setSites(s.data);
    };

    const notify = (msg, isError = false) => {
        if (isError) setError(msg); else setSuccess(msg);
        setTimeout(() => { setSuccess(''); setError(''); }, 3000);
    };

    const handleUser = async (e) => {
        e.preventDefault(); setLoading(true);
        try {
            await api.post('/admin/utilisateurs', { ...userForm, region_id: userForm.region_id || null, site_id: userForm.site_id || null });
            notify('Utilisateur créé.');
            setUserForm({ nom: '', email: '', password: '', role: 'site', region_id: '', site_id: '' });
        } catch (err) { notify(err.response?.data?.message || 'Erreur.', true); }
        finally { setLoading(false); }
    };

    const handleRegion = async (e) => {
        e.preventDefault(); setLoading(true);
        try {
            await api.post('/admin/regions', regionForm);
            notify('Région créée.'); setRegionForm({ nom: '' }); fetchData();
        } catch { notify('Erreur.', true); } finally { setLoading(false); }
    };

    const handleSite = async (e) => {
        e.preventDefault(); setLoading(true);
        try {
            await api.post('/admin/sites', siteForm);
            notify('Site créé.'); setSiteForm({ nom: '', region_id: '' }); fetchData();
        } catch { notify('Erreur.', true); } finally { setLoading(false); }
    };

    const tabs = [
        { key: 'users', label: 'Utilisateurs' },
        { key: 'regions', label: 'Régions' },
        { key: 'sites', label: 'Sites' },
    ];

    return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Gestion</h1>
                <p style={styles.subtitle}>Gérer les utilisateurs, régions et sites</p>
            </div>

            {success && <div style={styles.alertSuccess}>{success}</div>}
            {error && <div style={styles.alertError}>{error}</div>}

            <div style={styles.tabs}>
                {tabs.map(t => (
                    <button key={t.key} onClick={() => setActiveTab(t.key)}
                        style={{ ...styles.tab, ...(activeTab === t.key ? styles.tabActive : {}) }}>
                        {t.label}
                    </button>
                ))}
            </div>

            {activeTab === 'users' && (
                <div style={styles.formCard}>
                    <div style={styles.cardTitle}>Créer un utilisateur</div>
                    <form onSubmit={handleUser} style={styles.form}>
                        <div style={styles.row}>
                            <div style={styles.field}>
                                <label style={styles.label}>Nom complet</label>
                                <input value={userForm.nom} onChange={e => setUserForm({ ...userForm, nom: e.target.value })} style={styles.input} placeholder="Nom..." required />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Email</label>
                                <input type="email" value={userForm.email} onChange={e => setUserForm({ ...userForm, email: e.target.value })} style={styles.input} placeholder="email@..." required />
                            </div>
                        </div>
                        <div style={styles.row}>
                            <div style={styles.field}>
                                <label style={styles.label}>Mot de passe</label>
                                <input type="password" value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} style={styles.input} required />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Rôle</label>
                                <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value, region_id: '', site_id: '' })} style={styles.input}>
                                    <option value="admin">Administrateur</option>
                                    <option value="region">Région</option>
                                    <option value="site">Site</option>
                                </select>
                            </div>
                        </div>
                        {userForm.role === 'region' && (
                            <div style={styles.field}>
                                <label style={styles.label}>Région</label>
                                <select value={userForm.region_id} onChange={e => setUserForm({ ...userForm, region_id: e.target.value })} style={styles.input}>
                                    <option value="">— Sélectionner —</option>
                                    {regions.map(r => <option key={r.id} value={r.id}>{r.nom}</option>)}
                                </select>
                            </div>
                        )}
                        {userForm.role === 'site' && (
                            <div style={styles.row}>
                                <div style={styles.field}>
                                    <label style={styles.label}>Région</label>
                                    <select value={userForm.region_id} onChange={e => setUserForm({ ...userForm, region_id: e.target.value, site_id: '' })} style={styles.input}>
                                        <option value="">— Sélectionner —</option>
                                        {regions.map(r => <option key={r.id} value={r.id}>{r.nom}</option>)}
                                    </select>
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>Site</label>
                                    <select value={userForm.site_id} onChange={e => setUserForm({ ...userForm, site_id: e.target.value })} style={styles.input}>
                                        <option value="">— Sélectionner —</option>
                                        {sites.filter(s => !userForm.region_id || s.region_id === parseInt(userForm.region_id)).map(s => <option key={s.id} value={s.id}>{s.nom}</option>)}
                                    </select>
                                </div>
                            </div>
                        )}
                        <button type="submit" style={styles.btn} disabled={loading}>{loading ? 'Création...' : 'Créer l\'utilisateur'}</button>
                    </form>
                </div>
            )}

            {activeTab === 'regions' && (
                <div style={styles.splitLayout}>
                    <div style={styles.formCard}>
                        <div style={styles.cardTitle}>Ajouter une région</div>
                        <form onSubmit={handleRegion} style={styles.form}>
                            <div style={styles.field}>
                                <label style={styles.label}>Nom de la région</label>
                                <input value={regionForm.nom} onChange={e => setRegionForm({ nom: e.target.value })} style={styles.input} placeholder="Ex: Région Rabat-Salé..." required />
                            </div>
                            <button type="submit" style={styles.btn} disabled={loading}>{loading ? '...' : 'Ajouter'}</button>
                        </form>
                    </div>
                    <div style={styles.listCard}>
                        <div style={styles.cardTitle}>Régions ({regions.length})</div>
                        <div style={styles.list}>
                            {regions.map(r => (
                                <div key={r.id} style={styles.listItem}>
                                    <span>{r.nom}</span>
                                    <span style={styles.listBadge}>{r.sites?.length || 0} sites</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'sites' && (
                <div style={styles.splitLayout}>
                    <div style={styles.formCard}>
                        <div style={styles.cardTitle}>Ajouter un site</div>
                        <form onSubmit={handleSite} style={styles.form}>
                            <div style={styles.field}>
                                <label style={styles.label}>Nom du site</label>
                                <input value={siteForm.nom} onChange={e => setSiteForm({ ...siteForm, nom: e.target.value })} style={styles.input} placeholder="Ex: Site Hay Riad..." required />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Région</label>
                                <select value={siteForm.region_id} onChange={e => setSiteForm({ ...siteForm, region_id: e.target.value })} style={styles.input} required>
                                    <option value="">— Sélectionner —</option>
                                    {regions.map(r => <option key={r.id} value={r.id}>{r.nom}</option>)}
                                </select>
                            </div>
                            <button type="submit" style={styles.btn} disabled={loading}>{loading ? '...' : 'Ajouter'}</button>
                        </form>
                    </div>
                    <div style={styles.listCard}>
                        <div style={styles.cardTitle}>Sites ({sites.length})</div>
                        <div style={styles.list}>
                            {sites.map(s => (
                                <div key={s.id} style={styles.listItem}>
                                    <span>{s.nom}</span>
                                    <span style={styles.listBadge}>{s.region?.nom}</span>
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
    container: { padding: '40px', fontFamily: "'Segoe UI', system-ui, sans-serif" },
    pageHeader: { marginBottom: '28px' },
    title: { fontSize: '26px', fontWeight: '700', color: '#111', margin: '0 0 6px 0' },
    subtitle: { color: '#888', fontSize: '14px', margin: 0 },
    alertSuccess: { background: '#e8f5e9', color: '#2e7d32', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    alertError: { background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    tabs: { display: 'flex', gap: '4px', marginBottom: '24px', background: '#f0f0f0', padding: '4px', borderRadius: '8px', width: 'fit-content' },
    tab: { padding: '8px 20px', borderRadius: '6px', border: 'none', background: 'transparent', cursor: 'pointer', fontWeight: '600', fontSize: '13px', color: '#888' },
    tabActive: { background: 'white', color: '#111', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' },
    formCard: { background: 'white', borderRadius: '10px', padding: '28px', maxWidth: '600px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
    cardTitle: { fontSize: '13px', fontWeight: '700', color: '#111', marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '0.5px' },
    form: { display: 'flex', flexDirection: 'column', gap: '18px' },
    row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
    field: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontSize: '11px', fontWeight: '700', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.5px' },
    input: { padding: '10px 12px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px' },
    btn: { padding: '12px', background: '#0f1923', color: 'white', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
    splitLayout: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' },
    listCard: { background: 'white', borderRadius: '10px', padding: '28px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
    list: { display: 'flex', flexDirection: 'column', gap: '8px' },
    listItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#f8f9fb', borderRadius: '6px', fontSize: '13.5px', color: '#333' },
    listBadge: { background: '#e3f2fd', color: '#0288d1', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
};