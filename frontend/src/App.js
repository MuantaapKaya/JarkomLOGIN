import React, { useState, useEffect } from 'react';

// === GANTI INI ===
// Cek port backend Anda saat 'dotnet run'
const API_URL = 'https://localhost:7123/api/auth'; 

function App() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('Silakan login menggunakan LDAP atau Google OAuth.');

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const authCode = urlParams.get('code');

    if (authCode) {
      setMessage('Mendapat kode dari Google, menukar token...');
      window.history.pushState({}, null, '/'); 
      sendCodeToBackend(authCode);
    }
  }, []); 

  const sendCodeToBackend = async (code) => {
    try {
      const response = await fetch(`${API_URL}/google-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code })
      });
      const data = await response.json();
      setMessage(response.ok ? 'Login Google Berhasil!' : `Error: ${data.message}`);
    } catch (error) {
      setMessage('Error koneksi ke backend.');
    }
  };

  const handleLdapLogin = async (e) => {
    e.preventDefault();
    setMessage('Mencoba login LDAP...');
    try {
      const response = await fetch(`${API_URL}/ldap-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username, password: password })
      });
      const data = await response.json();
      setMessage(data.message);
    } catch (error) {
      setMessage('Error koneksi ke backend.');
    }
  };

  const handleGoogleLogin = () => {
    // === GANTI INI ===
    const CLIENT_ID = 'ID_CLIENT_GOOGLE_ANDA.apps.googleusercontent.com';
    const REDIRECT_URI = 'http://localhost:3000'; // Harus sama
    const SCOPE = 'email profile';

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${CLIENT_ID}&redirect_uri=${REDIRECT_URI}&scope=${SCOPE}`;
    window.location.href = authUrl;
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Aplikasi Login Sederhana </h1>
      <p><strong>Status:</strong> {message}</p>

      <hr />

      <h3>1. Test Login LDAP</h3>
      <form onSubmit={handleLdapLogin}>
        <div>
          Username:
          <input 
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
          />
        </div>
        <div>
          Password:
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
          />
        </div>
        <button type="submit">Login LDAP</button>
      </form>

      <hr />

      <h3>2. Test Login OAuth</h3>
      <button onClick={handleGoogleLogin}>Login dengan Google</button>
    </div>
  );
}

export default App;