import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { ShieldCheck, Download } from 'lucide-react';

// 1. Accept 'role' as a prop
export default function AdminPanel({ role }) {
  const [logs, setLogs] = useState([]);
  const [secrets, setSecrets] = useState([]);

  const styles = {
    container: {
      width: '100%',
      marginTop: '40px',
      backgroundColor: 'white',
      padding: '24px',
      borderRadius: '12px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      boxSizing: 'border-box'
    },
    table: {
      width: '100%',
      borderCollapse: 'separate',
      borderSpacing: '0 12px',
    },
    th: {
      textAlign: 'left',
      padding: '12px',
      color: '#6b7280',
      fontSize: '12px',
      textTransform: 'uppercase',
      letterSpacing: '0.05em'
    },
    td: {
      padding: '16px',
      backgroundColor: '#f9fafb',
      borderTop: '1px solid #edf2f7',
      borderBottom: '1px solid #edf2f7',
    },
    exportBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      backgroundColor: '#10b981',
      color: 'white',
      border: 'none',
      padding: '10px 16px',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: '600'
    }
  };

  useEffect(() => {
    fetchLogs();
    fetchSecrets();
  }, []);

  async function fetchLogs() {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error) setLogs(data);
  }

  async function fetchSecrets() {
    const { data } = await supabase.from('secrets').select('*');
    if (data) setSecrets(data);
  }

  const exportToCSV = () => {
    const headers = "ID,Service,Encrypted_Password,Timestamp\n";
    const rows = secrets.map(s => 
      `${s.id},"${s.label}","${s.encrypted_password}",${s.created_at}`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'secure_vault_backup.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.container}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShieldCheck color="#ef4444" />
          <h3 style={{ margin: 0 }}>Security Audit Logs</h3>
        </div>
        
        {/* 2. Wrap the button so ONLY the owner sees it */}
        {role === 'owner' && (
          <button onClick={exportToCSV} style={styles.exportBtn}>
            <Download size={16} /> Export Backup (CSV)
          </button>
        )}
      </div>
      
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>User</th>
            <th style={styles.th}>Action</th>
            <th style={styles.th}>Resource</th>
            <th style={styles.th}>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {logs.map(log => (
            <tr key={log.id}>
              <td style={{ ...styles.td, borderRadius: '8px 0 0 8px', borderLeft: '1px solid #edf2f7' }}>
                {log.user_id.slice(0, 8)}
              </td>
              <td style={styles.td}>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  backgroundColor: '#dcfce7',
                  color: '#166534',
                  fontSize: '11px',
                  fontWeight: 'bold'
                }}>
                  {log.action}
                </span>
              </td>
              <td style={styles.td}>{log.target_label}</td>
              <td style={{ ...styles.td, borderRadius: '0 8px 8px 0', borderRight: '1px solid #edf2f7', color: '#9ca3af' }}>
                {new Date(log.created_at).toLocaleTimeString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}