import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import Vault from './Vault';
import Auth from './Auth';
import AdminPanel from './AdminPanel';
import UserManagement from './UserManagement';
import { Shield, Lock } from 'lucide-react';

function App() {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null);
  const [isRecovering, setIsRecovering] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchRole(session.user.id);
    });

    // Listen for Auth events
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session);
      
      if (event === "PASSWORD_RECOVERY") {
        setIsRecovering(true);
      } else if (session) {
        fetchRole(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchRole(userId) {
    const { data } = await supabase.from('profiles').select('role').eq('id', userId).single();
    if (data) setRole(data.role);
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      alert(error.message);
    } else {
      alert("Hodor has updated your password successfully!");
      setIsRecovering(false);
    }
  };

  if (!session && !isRecovering) return <Auth />;

  // RENDER: HODOR Reset Password Form
  if (isRecovering) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', fontFamily: 'Inter, sans-serif' }}>
        <div style={{ padding: '40px', maxWidth: '400px', width: '100%', textAlign: 'center', backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
          <Shield size={48} color="#1e293b" style={{ marginBottom: '15px' }} />
          <h2 style={{ marginBottom: '10px' }}>HODOR Reset</h2>
          <form onSubmit={handleUpdatePassword}>
            <input 
              type="password" 
              placeholder="Enter new strong password" 
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{ width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
              required
            />
            <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#1e293b', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>
              Confirm New Password
            </button>
          </form>
        </div>
      </div>
    );
  }

  // RENDER: HODOR Dashboard
  return (
    <div style={{ 
      padding: '40px 20px', 
      maxWidth: '850px', 
      margin: '0 auto', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center',
      fontFamily: 'Inter, sans-serif'
    }}>
      
      {/* BRANDED HEADER */}
      <header style={{ textAlign: 'center', marginBottom: '50px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '15px' }}>
          <div style={{ backgroundColor: '#1e293b', padding: '12px', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
             <Lock size={36} color="white" />
          </div>
          <h1 style={{ fontSize: '3rem', margin: 0, letterSpacing: '-2px', fontWeight: '900', color: '#1e293b' }}>HODOR</h1>
        </div>
        <div style={{ marginTop: '15px' }}>
          <span style={{ 
            backgroundColor: '#e2e8f0', 
            padding: '4px 12px', 
            borderRadius: '20px', 
            fontSize: '12px', 
            fontWeight: '700', 
            color: '#475569',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            {role || 'Loading...'}
          </span>
          <p style={{ color: '#94a3b8', marginTop: '10px', fontSize: '14px' }}>
            Securing: <span style={{ color: '#1e293b', fontWeight: '500' }}>{session.user.email}</span>
          </p>
        </div>
      </header>
      
      {/* DASHBOARD COMPONENTS */}
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* PASSED ROLE PROP HERE */}
        <Vault session={session} role={role} />
        
        {role === 'owner' && <UserManagement session={session} />}
        
        {(role === 'owner' || role === 'admin') && <AdminPanel role={role} />}
      </div>
      
      <button 
        onClick={() => supabase.auth.signOut()} 
        style={{ 
          marginTop: '50px', 
          backgroundColor: 'transparent', 
          color: '#ef4444', 
          border: '1px solid #fee2e2', 
          padding: '10px 24px', 
          borderRadius: '8px', 
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '14px'
        }}
      >
        Close the Door (Sign Out)
      </button>
    </div>
  );
}

export default App;