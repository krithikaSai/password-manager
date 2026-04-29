import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import CryptoJS from 'crypto-js';
import { Eye, EyeOff, Lock, Plus, Search, ShieldCheck, ShieldX, Copy, KeyRound, Trash2 } from 'lucide-react';

const MASTER_KEY = import.meta.env.VITE_MASTER_KEY;

export default function Vault({ session, role }) { // Added role prop
  const [secrets, setSecrets] = useState([]);
  const [label, setLabel] = useState('');
  const [password, setPassword] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchSecrets();
  }, []);

  const isPasswordStrong = (pw) => {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(pw);
    const hasLowerCase = /[a-z]/.test(pw);
    const hasNumber = /[0-9]/.test(pw);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pw);
    return pw.length >= minLength && hasUpperCase && hasLowerCase && (hasNumber && hasSpecial);
  };

  async function fetchSecrets() {
    const { data, error } = await supabase.from('secrets').select('*');
    if (error) console.error('Database Error:', error);
    else setSecrets(data || []);
  }

  async function addSecret(e) {
    e.preventDefault();
    if (!isPasswordStrong(password)) {
      alert("❌ Password too weak!");
      return;
    }

    const encrypted = CryptoJS.AES.encrypt(password, MASTER_KEY).toString();
    const { error } = await supabase.from('secrets').insert([
      { label, encrypted_password: encrypted, created_by: session.user.id }
    ]);

    if (error) {
      alert(error.message);
    } else {
      // LOG THE CREATION
      await supabase.from('audit_logs').insert([
        { user_id: session.user.id, action: 'CREATED_SECRET', target_label: label }
      ]);
      
      setLabel(''); setPassword('');
      fetchSecrets();
    }
  }

  const deleteSecret = async (id, label) => {
    if (confirm(`Are you sure you want to delete the credentials for ${label}?`)) {
      const { error } = await supabase.from('secrets').delete().eq('id', id);
      
      if (error) {
        alert(error.message);
      } else {
        // LOG THE DELETION
        await supabase.from('audit_logs').insert([
          { user_id: session.user.id, action: 'DELETED_SECRET', target_label: label }
        ]);
        fetchSecrets();
      }
    }
  };

  const copyAndLog = async (encryptedText, label) => {
    const bytes = CryptoJS.AES.decrypt(encryptedText, MASTER_KEY);
    const originalText = bytes.toString(CryptoJS.enc.Utf8);

    await navigator.clipboard.writeText(originalText);
    alert(`HODOR has copied the ${label} password to your clipboard.`);

    await supabase.from('audit_logs').insert([
      { user_id: session.user.id, action: 'COPIED_PASSWORD', target_label: label }
    ]);
  };

  const filteredSecrets = secrets.filter((s) =>
    s.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ width: '100%', maxWidth: '650px', margin: 'auto', fontFamily: 'Inter, sans-serif' }}>
      
      {/* ADD NEW CREDENTIAL SECTION */}
      <div style={{ backgroundColor: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', marginBottom: '30px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ backgroundColor: '#eff6ff', padding: '8px', borderRadius: '8px' }}>
                <Plus size={20} color="#2563eb" />
            </div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#1e293b' }}>Add New Credential</h3>
        </div>
        
        <form onSubmit={addSecret} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <input 
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}
              placeholder="Service (e.g. AWS)" 
              value={label} 
              onChange={e => setLabel(e.target.value)} 
              required 
            />
            <input 
              style={{ flex: 1, padding: '12px', borderRadius: '8px', border: isPasswordStrong(password) ? '2px solid #10b981' : password ? '2px solid #ef4444' : '1px solid #cbd5e1', outline: 'none' }}
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
            <button type="submit" style={{ padding: '0 24px', backgroundColor: '#1e293b', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
              Add
            </button>
          </div>

          {password && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '500', color: isPasswordStrong(password) ? '#10b981' : '#ef4444' }}>
              {isPasswordStrong(password) ? <ShieldCheck size={14} /> : <ShieldX size={14} />}
              {isPasswordStrong(password) ? 'Shields up: Strong password' : 'Weak password'}
            </div>
          )}
        </form>
      </div>

      {/* SEARCH BAR */}
      <div style={{ position: 'relative', marginBottom: '25px' }}>
        <Search style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
        <input 
          type="text"
          placeholder="Search your vault..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ width: '100%', padding: '14px 14px 14px 44px', borderRadius: '12px', border: '1px solid #e2e8f0', boxSizing: 'border-box', outline: 'none', backgroundColor: '#f8fafc', fontSize: '15px' }}
        />
      </div>

      {/* VAULT LIST */}
      <div style={{ backgroundColor: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        {filteredSecrets.map((s) => (
          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                {s.label.charAt(0).toUpperCase()}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: '600', color: '#1e293b' }}>{s.label}</span>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>{new Date(s.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => copyAndLog(s.encrypted_password, s.label)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: 'white', cursor: 'pointer' }}>
                <Copy size={16} /> Copy
              </button>
              
              {/* DELETE BUTTON: Only for Admin and Owner */}
              {(role === 'admin' || role === 'owner') && (
                <button 
                  onClick={() => deleteSecret(s.id, s.label)} 
                  style={{ display: 'flex', alignItems: 'center', padding: '8px', borderRadius: '8px', border: '1px solid #fee2e2', backgroundColor: 'white', color: '#ef4444', cursor: 'pointer' }}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}