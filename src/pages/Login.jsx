import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

export default function Login() {
  const [type, setType] = useState('staff');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError('');

    // Step 1: Login via Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: username,
      password,
    });

    if (authError) {
      setError('Invalid email or password');
      return;
    }

    const user = authData.user;

    // Step 2: Query 'users' table for role
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id) // Use ID to avoid mismatch
      .single();

    if (userError || !userData) {
      setError('User role not found.');
      return;
    }

    const role = userData.role;

    // Step 3: Redirect based on role
    switch (role) {
      case 'admin':
        navigate('/admin');
        break;
      case 'staff':
        navigate('/staff-register');
        break;
      case 'student':
        navigate('/student-register');
        break;
      default:
        setError('Unknown role.');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-28 bg-white shadow-lg p-6 rounded-lg">
      <div className="flex justify-between mb-4">
        <a href="/staff-register" className="text-blue-500 text-sm">Register as Staff</a>
        <a href="/student-register" className="text-blue-500 text-sm">Register as Student</a>
      </div>
      <h2 className="text-center text-xl font-bold mb-4">Login</h2>
      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
      <div className="flex flex-col gap-3">
        <label htmlFor="userType">Login as:</label>
        <select
          id="userType"
          className="border p-2 rounded"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
          <option value="student">Student</option>
        </select>
        <input
          type="email"
          placeholder="Email"
          className="border p-2 rounded"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="border p-2 rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          onClick={handleLogin}
          className="bg-blue-600 text-white py-2 rounded"
        >
          Login
        </button>
      </div>
    </div>
  );
}
