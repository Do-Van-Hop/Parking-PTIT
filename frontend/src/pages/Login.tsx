import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Car, Lock, User } from 'lucide-react';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { role } = await login(username, password);
      toast.success('Đăng nhập thành công!');
      navigate(role === 'admin' ? '/dashboard' : '/checkin');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap');

        .login-root {
          font-family: 'Be Vietnam Pro', sans-serif;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8f8f8;
          background-image:
            radial-gradient(circle at 15% 20%, rgba(213,28,57,.07) 0%, transparent 45%),
            radial-gradient(circle at 85% 80%, rgba(213,28,57,.05) 0%, transparent 40%);
          padding: 24px;
        }

        /* Decorative dots pattern */
        .login-root::before {
          content: '';
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background-image: radial-gradient(circle, #D51C39 1px, transparent 1px);
          background-size: 28px 28px;
          opacity: .04;
          pointer-events: none;
        }

        .login-card {
          background: #fff;
          border-radius: 20px;
          width: 100%;
          max-width: 420px;
          border: 1.5px solid #f0f0f0;
          box-shadow: 0 20px 60px rgba(0,0,0,.1), 0 4px 12px rgba(213,28,57,.08);
          overflow: hidden;
          position: relative;
          z-index: 1;
        }

        /* Top brand stripe */
        .login-header {
          background: #D51C39;
          padding: 36px 32px 32px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }

        /* Subtle arc decoration inside header */
        .login-header::after {
          content: '';
          position: absolute;
          bottom: -40px; left: 50%;
          transform: translateX(-50%);
          width: 340px; height: 80px;
          border-radius: 50%;
          background: #fff;
        }

        .login-logo-ring {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 64px; height: 64px;
          border-radius: 18px;
          background: rgba(255,255,255,.2);
          border: 2px solid rgba(255,255,255,.35);
          margin-bottom: 14px;
          position: relative;
          z-index: 1;
        }

        .login-title {
          font-size: 22px;
          font-weight: 800;
          color: #fff;
          margin: 0;
          letter-spacing: -.2px;
          position: relative;
          z-index: 1;
        }

        .login-subtitle {
          font-size: 13px;
          color: rgba(255,255,255,.75);
          margin: 5px 0 0;
          position: relative;
          z-index: 1;
        }

        /* Form area */
        .login-body {
          padding: 40px 32px 32px;
        }

        .login-field-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #374151;
          margin-bottom: 7px;
        }

        .login-input-wrap {
          position: relative;
          margin-bottom: 18px;
        }

        .login-input-icon {
          position: absolute;
          left: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: #9ca3af;
          pointer-events: none;
          display: flex;
        }

        .login-input {
          width: 100%;
          padding: 11px 14px 11px 42px;
          border: 1.5px solid #e5e7eb;
          border-radius: 10px;
          font-family: 'Be Vietnam Pro', sans-serif;
          font-size: 14px;
          color: #111827;
          background: #fafafa;
          outline: none;
          transition: border-color .2s, background .2s, box-shadow .2s;
          box-sizing: border-box;
        }

        .login-input:focus {
          border-color: #D51C39;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(213,28,57,.1);
        }

        .login-input::placeholder { color: #c0c5ce; }

        /* Show/hide password button */
        .login-eye-btn {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          padding: 2px;
          color: #9ca3af;
          display: flex;
          align-items: center;
          transition: color .15s;
        }
        .login-eye-btn:hover { color: #D51C39; }

        /* Submit button */
        .login-btn {
          width: 100%;
          padding: 13px;
          background: #D51C39;
          color: #fff;
          font-family: 'Be Vietnam Pro', sans-serif;
          font-size: 15px;
          font-weight: 700;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: background .15s, transform .1s, box-shadow .15s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          box-shadow: 0 4px 14px rgba(213,28,57,.3);
          margin-top: 6px;
        }

        .login-btn:hover:not(:disabled) {
          background: #b81730;
          box-shadow: 0 6px 20px rgba(213,28,57,.4);
          transform: translateY(-1px);
        }

        .login-btn:active:not(:disabled) { transform: scale(.98); }

        .login-btn:disabled {
          background: #f3a5b1;
          box-shadow: none;
          cursor: not-allowed;
        }

        /* Spinner inside button */
        @keyframes spin { to { transform: rotate(360deg); } }
        .login-spinner {
          width: 16px; height: 16px;
          border: 2.5px solid rgba(255,255,255,.4);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin .7s linear infinite;
        }

        /* Demo hint */
        .login-demo {
          margin-top: 20px;
          padding: 12px 14px;
          background: #fafafa;
          border: 1px dashed #e5e7eb;
          border-radius: 9px;
          text-align: center;
        }

        .login-demo p {
          font-size: 11.5px;
          color: #6b7280;
          margin: 0 0 3px;
          font-weight: 500;
        }

        .login-demo span {
          font-size: 11px;
          color: #9ca3af;
          font-family: 'Courier New', monospace;
        }

        /* Divider */
        .login-divider {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 20px 0;
        }

        .login-divider-line {
          flex: 1;
          height: 1px;
          background: #f3f4f6;
        }

        .login-divider span {
          font-size: 11px;
          color: #9ca3af;
          font-weight: 500;
        }
      `}</style>

      <div className="login-root">
        <div className="login-card">

          {/* ---- Header ---- */}
          <div className="login-header">
            <div className="login-logo-ring">
              <Car color="#fff" size={28} />
            </div>
            <h2 className="login-title">PTIT Smart Parking</h2>
            <p className="login-subtitle">Hệ thống quản lý bãi đỗ xe thông minh</p>
          </div>

          {/* ---- Form ---- */}
          <div className="login-body">
            <form onSubmit={handleSubmit}>

              {/* Username */}
              <label className="login-field-label" htmlFor="username">Tên đăng nhập</label>
              <div className="login-input-wrap">
                <span className="login-input-icon">
                  <User size={16} />
                </span>
                <input
                  id="username"
                  type="text"
                  className="login-input"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="admin / guard1"
                  required
                  autoComplete="username"
                />
              </div>

              {/* Password */}
              <label className="login-field-label" htmlFor="password">Mật khẩu</label>
              <div className="login-input-wrap" style={{ marginBottom: 0 }}>
                <span className="login-input-icon">
                  <Lock size={16} />
                </span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="login-input"
                  style={{ paddingRight: 40 }}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="login-eye-btn"
                  onClick={() => setShowPassword(v => !v)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>

              {/* Submit */}
              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? (
                  <>
                    <span className="login-spinner" />
                    Đang đăng nhập...
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                      <polyline points="10 17 15 12 10 7"/>
                      <line x1="15" y1="12" x2="3" y2="12"/>
                    </svg>
                    Đăng nhập
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="login-divider">
              <div className="login-divider-line" />
              <span>Tài khoản demo</span>
              <div className="login-divider-line" />
            </div>

            {/* Demo hint */}
            <div className="login-demo">
              <p>👤 Admin: <span>admin / admin123</span></p>
              <p style={{ marginTop: 4 }}>🛡️ Guard: <span>guard1 / guard123</span></p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;