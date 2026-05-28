import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import heroBg from '../assets/crop.png';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setLocalError('Please enter both username and password.');
      return;
    }

    setLocalError('');
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      setLocalError(err.message || 'Incorrect credentials, please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex justify-center items-center min-h-screen px-4"
      style={{
        backgroundImage: `url(${heroBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Dark overlay so the form is readable */}
      <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />

      {/* Login card */}
      <div className="relative z-10 w-full max-w-[440px] bg-slate-900/80 backdrop-blur-md border border-white/10 p-8 lg:p-10 rounded-2xl shadow-2xl animate-fadeIn">
        <div className="text-center mb-8">
          <div className="text-3xl font-extrabold bg-gradient-to-r from-primary to-indigo-300 bg-clip-text text-transparent tracking-widest">
            TUZAMURANE
          </div>
          <div className="text-[10px] font-bold text-slate-500 tracking-[4px] mt-1 uppercase">
            COOPERATIVE SOCIETY
          </div>
          <div className="text-xs text-slate-400 mt-3 font-medium">
            Sales Information Management System (SIMS)
          </div>
        </div>

        {localError && (
          <div className="flex items-center gap-3 bg-danger/10 border border-danger/20 text-red-300 p-4 rounded-xl mb-6 text-sm leading-normal">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5 text-danger shrink-0">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{localError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="username">
              Username
            </label>
            <input
              type="text"
              id="username"
              className="w-full px-4 py-3 bg-slatePrimary border border-borderLight text-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-150"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              autoComplete="username"
              required
            />
          </div>

          <div className="mb-8">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2" htmlFor="password">
              Password
            </label>
            <input
              type="password"
              id="password"
              className="w-full px-4 py-3 bg-slatePrimary border border-borderLight text-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-150"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-primary hover:bg-primary-hover active:scale-[0.98] text-white font-bold rounded-xl text-sm transition-all duration-150 shadow-lg hover:shadow-primary/20 flex items-center justify-center gap-2"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin-custom"></span> Authenticating...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <span>Sign In Securely</span>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5.5 h-5.5">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </span>
            )}
          </button>
        </form>

        <div className="text-center mt-8 pt-6 border-t border-white/10">
          <p className="text-[11px] text-slate-400">
            For another help you can contact us
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
