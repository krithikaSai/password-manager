import { useState } from 'react';
import { supabase } from './supabaseClient';

export default function Auth() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState(''); 

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    const { error } = isSignUp 
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      alert(error.message);
    } else if (isSignUp) {
      setMessage('Check your email for the confirmation link!');
    }
    
    setLoading(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!email) return alert("Please enter your email address first.");
    
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin, 
    });

    if (error) {
      alert(error.message);
    } else {
      setMessage("Password reset link sent to your email!");
    }
    setLoading(false);
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '80vh', 
      fontFamily: 'Inter, sans-serif' 
    }}>
      
      {/* HODOR BRANDING SECTION */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ 
          fontSize: '4rem', 
          margin: '0', 
          color: '#1e293b', 
          fontWeight: '900', 
          letterSpacing: '-2px',
          lineHeight: '1'
        }}>
          HODOR
        </h1>
        <p style={{ 
          fontSize: '1.2rem', 
          color: '#64748b', 
          marginTop: '10px',
          fontWeight: '400' 
        }}>
          Welcome to Hodor. Your secure vault.
        </p>
        <div style={{ 
          height: '4px', 
          width: '60px', 
          backgroundColor: '#3b82f6', 
          margin: '20px auto', 
          borderRadius: '2px' 
        }}></div>
      </div>

      {/* LOGIN CARD */}
      <div style={{ 
        width: '320px', 
        padding: '30px', 
        border: '1px solid #e2e8f0', 
        borderRadius: '16px', 
        backgroundColor: 'white', 
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' 
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '20px', fontSize: '1.25rem', color: '#1e293b' }}>
          {isSignUp ? 'Create Account' : 'Hold the Door'}
        </h2>
        
        {message && (
          <div style={{ 
            padding: '10px', 
            backgroundColor: '#dcfce7', 
            color: '#166534', 
            borderRadius: '6px', 
            fontSize: '13px', 
            marginBottom: '15px', 
            textAlign: 'center',
            fontWeight: '500'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleAuth}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>Email</label>
            <input 
              type="email" 
              style={{ width: '100%', padding: '12px', marginTop: '5px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', outline: 'none' }}
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>
          
          {!message && (
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '14px', fontWeight: '600', color: '#475569' }}>Password</label>
              <input 
                type="password" 
                style={{ width: '100%', padding: '12px', marginTop: '5px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', outline: 'none' }}
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required={!isSignUp || !message} 
              />
            </div>
          )}

          <button 
            disabled={loading} 
            style={{ 
              width: '100%', 
              padding: '12px', 
              backgroundColor: '#1e293b', 
              color: 'white', 
              border: 'none', 
              borderRadius: '8px', 
              cursor: 'pointer', 
              fontWeight: 'bold',
              fontSize: '16px',
              transition: 'background-color 0.2s'
            }}
          >
            {loading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Enter Vault'}
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '20px', gap: '12px' }}>
          <button 
            onClick={() => setIsSignUp(!isSignUp)} 
            style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontSize: '13px', fontWeight: '500' }}
          >
            {isSignUp ? 'Already have an account? Login' : 'Need an account? Sign Up'}
          </button>

          {!isSignUp && (
            <button 
              onClick={handleResetPassword} 
              style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '12px', textDecoration: 'underline' }}
            >
              Forgot Password?
            </button>
          )}
        </div>
      </div>
    </div>
  );
}