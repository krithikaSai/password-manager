import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Users, RotateCw, Trash2 } from 'lucide-react'; // Added Trash2

export default function UserManagement({ session }) { // Added session prop to identify current user
  const [profiles, setProfiles] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchProfiles();
  }, []);

  async function fetchProfiles() {
    setIsRefreshing(true);
    const { data } = await supabase.from('profiles').select('*').order('username', { ascending: true });
    if (data) setProfiles(data);
    setIsRefreshing(false);
  }

  async function updateRole(userId, newRole) {
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId);

    if (error) {
      alert("Error: Only Owners can change roles.");
    } else {
      fetchProfiles();
    }
  }

  // NEW: Delete User Function
  async function deleteUser(userId, username) {
    if (confirm(`Are you sure you want to remove ${username} from the team?`)) {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId);

      if (error) {
        alert("Error: " + error.message);
      } else {
        fetchProfiles();
      }
    }
  }

  const cardStyle = {
    width: '100%',
    marginTop: '20px',
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    boxSizing: 'border-box'
  };

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Users color="#2563eb" />
          <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '600' }}>Team Management</h4>
        </div>
        
        <button 
          onClick={fetchProfiles}
          disabled={isRefreshing}
          style={{ 
            display: 'flex', alignItems: 'center', gap: '5px', background: 'none', 
            border: '1px solid #e2e8f0', padding: '6px 12px', borderRadius: '6px', 
            cursor: 'pointer', fontSize: '12px', color: '#64748b'
          }}
        >
          <RotateCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
          {isRefreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {profiles.map(profile => (
          <div key={profile.id} style={{ 
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
            padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontWeight: '500', fontSize: '14px', color: '#1e293b' }}>{profile.username}</span>
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>ID: {profile.id.slice(0, 8)}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <select 
                value={profile.role} 
                onChange={(e) => updateRole(profile.id, e.target.value)}
                style={{ 
                  padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', 
                  backgroundColor: 'white', fontSize: '13px', outline: 'none', cursor: 'pointer'
                }}
              >
                <option value="viewer">Viewer</option>
                <option value="admin">Admin</option>
                <option value="owner">Owner</option>
              </select>

              {/* Only show delete button if it's not the currently logged-in user */}
              {profile.id !== session?.user?.id ? (
                <button 
                  onClick={() => deleteUser(profile.id, profile.username)}
                  style={{ 
                    background: 'none', border: 'none', color: '#ef4444', 
                    cursor: 'pointer', display: 'flex', alignItems: 'center',
                    padding: '4px', borderRadius: '4px', transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#fee2e2'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                  title="Remove User"
                >
                  <Trash2 size={18} />
                </button>
              ) : (
                <div style={{ width: '26px' }}></div> // Spacer for alignment
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}