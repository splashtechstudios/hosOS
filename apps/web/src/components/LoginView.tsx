'use client';

import React, { useState } from 'react';
import {
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { StaffUser, UserRole } from '@hosos/types';
import { useFeedback } from '@/context/FeedbackContext';
import { ENTERPRISE_ORG } from '@/lib/resortConfig';
import { useCRMTheme } from '@/components/CRMThemeProvider';
import { LottieAnimation } from '@/components/LottieAnimation';

interface LoginViewProps {
  onLoginSuccess: (user: StaffUser) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const { showFailed, showToast } = useFeedback();
  const { activeTheme } = useCRMTheme();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 860);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      let data: any = null;
      try {
        data = await res.json();
      } catch {
        throw new Error('Unable to reach the sign-in server right now. Please wait a moment and try again.');
      }

      if (!res.ok || !data?.success) {
        const friendlyError =
          res.status >= 500
            ? 'Sign-in service is temporarily unavailable. Please try again in a few seconds.'
            : data?.error || 'Invalid email or password. Please check your staff credentials.';
        throw new Error(friendlyError);
      }

      showToast({
        type: 'success',
        title: 'Authenticated Successfully',
        message: `Signed in as ${data.user.name} (${data.user.role.replace(/_/g, ' ')}).`,
      });

      onLoginSuccess({
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role as UserRole,
        department: data.user.department as any,
        pinCodeHash: data.user.pinCode,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
    } catch (err: any) {
      const msg =
        err?.name === 'TypeError'
          ? 'Connection issue while signing in. Please check your internet and try again.'
          : err?.message || 'Unable to sign in. Please verify your credentials and try again.';
      setErrorMsg(msg);
      showFailed(
        'Sign-In Unsuccessful',
        msg,
        'Need help accessing your account? Contact your Resort Administrator.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--bg-primary)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: isMobile ? '20px 12px' : '40px 20px',
    }}>
      <div style={{ width: '100%', maxWidth: '460px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', padding: '4px 0' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: isMobile ? '50px' : '58px',
            height: isMobile ? '50px' : '58px',
            borderRadius: '14px',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.06)',
            marginBottom: '10px',
            overflow: 'hidden',
            border: '1.5px solid var(--brand-border)',
          }}>
            <img
              src="/osieka-logo.jpg"
              alt="Osieka Resort Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
          {activeTheme.id !== 'default' && (
            <div style={{ marginBottom: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}>
              <span className="badge badge-brand" style={{ fontSize: '0.75rem', padding: '4px 12px', fontWeight: 700, gap: '6px' }}>
                <LottieAnimation
                  src={
                    activeTheme.id === 'christmas'
                      ? '/animations/snowman.json'
                      : activeTheme.id === 'new_year'
                        ? '/animations/fireworks.json'
                        : activeTheme.id === 'valentine'
                          ? '/animations/heart-sparkle.json'
                          : activeTheme.id === 'ovia'
                            ? '/animations/drum.json'
                            : '/animations/bouquet.json'
                  }
                  autoplay
                  style={{ width: '18px', height: '18px' }}
                />
                <span>{activeTheme.clearGreeting}! — {activeTheme.seasonLabel}</span>
              </span>
            </div>
          )}
          <h1 style={{ fontSize: isMobile ? '1.35rem' : '1.65rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            HosOS Enterprise Portal
          </h1>
          <p style={{ fontSize: isMobile ? '0.78rem' : '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {ENTERPRISE_ORG.name} • {ENTERPRISE_ORG.registrationNumber} • Ogori, Kogi State, Nigeria
          </p>
        </div>

        {/* Staff Sign In Card */}
        <div className="ent-card" style={{ padding: isMobile ? '20px 16px' : '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ marginBottom: '20px' }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                Staff Sign In
              </h2>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                Sign in with your official Osieka Resort staff credentials.
              </p>
            </div>

            {errorMsg && (
              <div style={{
                padding: '10px 14px',
                backgroundColor: 'var(--rose-bg)',
                border: '1px solid var(--rose-border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--rose-primary)',
                fontSize: '0.8rem',
                fontWeight: 600,
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}>
                <AlertCircle size={15} />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Official Staff Email Address
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. staff@osiekaresort.ng"
                    required
                    autoComplete="email"
                    style={{ width: '100%', paddingLeft: '34px' }}
                  />
                  <Mail size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '10px' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Password (No OTP Required)
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                    style={{ width: '100%', paddingLeft: '34px' }}
                  />
                  <Lock size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '10px' }} />
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Direct instant sign-in without OTP SMS delays.
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '10px', marginTop: '6px' }}
              >
                <span>{isLoading ? 'Authenticating...' : 'Sign In to Enterprise Portal'}</span>
                <ArrowRight size={15} />
              </button>
            </form>
          </div>

          <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-color)', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            HosOS Encrypted Staff Authentication
          </div>
        </div>
      </div>
    </div>
  );
}
