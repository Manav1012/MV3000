import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, KeyRound, LogOut, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OrangeSphereCanvas } from '../components/canvas/OrangeSphereCanvas';

type AuthMode = 'login' | 'register' | 'reset';

function mapFirebaseAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password). Use Google Sign-In below for instant access right now.';
  }
  if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
    return 'Incorrect email or password. Please check your credentials or use Password Recovery.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'An account already exists with this email. Switch to Sign In instead.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Please choose a password with at least 6 characters.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in popup was closed before completing.';
  }
  return raw.replace(/^Firebase:\s*/i, '');
}

export function LoginPage() {
  const {
    user,
    isAdmin,
    cartCount,
    reviews,
    setCartOpen,
    navigate,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    resetPassword,
    logout,
  } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const myReviews = user ? reviews.filter((r) => r.authorId === user.uid) : [];

  const handleGoogle = async () => {
    setError(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'reset') {
      setBusy(true);
      try {
        await resetPassword(email);
        setInfoMsg('If an account exists for that email, a password recovery link has been sent.');
      } catch (err) {
        setError(mapFirebaseAuthError(err));
      } finally {
        setBusy(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Please enter your display name (at least 2 characters).');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
      } else {
        await registerWithEmail(name, email, password);
      }
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#08080A] text-[#F8F9FA] pt-16 grid grid-cols-1 lg:grid-cols-12">
      {/* Left Split-Screen Interactive Orange Particle Sphere + Cursor Trail */}
      <section
        aria-label="Interactive Particle Sphere Stage"
        className="lg:col-span-6 relative min-h-[420px] lg:min-h-[calc(100vh-4rem)] border-b lg:border-b-0 lg:border-r border-white/8 overflow-hidden flex flex-col justify-between"
      >
        <div className="absolute inset-0 z-0">
          <OrangeSphereCanvas />
        </div>

        <div className="relative z-10 p-6 md:p-10 pointer-events-none flex items-center justify-between text-xs font-mono text-white/75">
          <span className="text-[#FF8C2B]">MV3000 Member Access</span>
          <span>Move cursor to ignite trail</span>
        </div>

        <div className="relative z-10 p-6 md:p-10 pointer-events-none space-y-3 bg-gradient-to-t from-[#08080A] via-[#08080A]/65 to-transparent">
          <h1 className="font-display text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-none">
            Sync Your Drops, Reviews & Profile
          </h1>
          <p className="text-sm text-[#D1D5DB] max-w-md leading-relaxed">
            Connected to Firebase Authentication and Cloud Firestore so your shopping bag, verified member reviews, and catalog permissions travel with you.
          </p>
        </div>
      </section>

      {/* Right Split-Screen Auth / Member Hub */}
      <section className="lg:col-span-6 flex items-center justify-center p-6 md:p-12 lg:p-16 bg-[#0B0C0F]">
        <div className="w-full max-w-md space-y-8">
          {user ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-mono text-[#D2FF00]">Authenticated Member</p>
                <h2 className="font-display text-4xl font-extrabold text-white">
                  {user.displayName || 'MV3000 Member'}
                </h2>
                <p className="text-sm text-[#9CA3AF]">{user.email}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#121316] border border-white/10 space-y-1">
                  <p className="text-xs text-[#9CA3AF]">Account Status</p>
                  <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#D2FF00]" />
                    <span>{isAdmin ? 'Admin' : user.emailVerified ? 'Verified' : 'Pending Verify'}</span>
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#121316] border border-white/10 space-y-1">
                  <p className="text-xs text-[#9CA3AF]">Synced Bag Items</p>
                  <p className="font-mono text-xl font-semibold text-white tabular-nums">
                    {cartCount}
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-[#121316] border border-white/10 space-y-3">
                <p className="text-xs font-mono text-[#D2FF00]">Your Published Reviews ({myReviews.length})</p>
                {myReviews.length === 0 ? (
                  <p className="text-xs text-[#9CA3AF]">
                    You haven’t published a review yet. Visit Section 07 on the Home page to add your genuine review.
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs text-[#D1D5DB]">
                    {myReviews.slice(0, 3).map((r) => (
                      <li key={r.id} className="truncate">
                        · {r.subject}: “{r.body}”
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#e0ff4d] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Open Bag</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('merchandise')}
                  className="inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-semibold text-white bg-[#181A1F] border border-white/12 hover:border-[#D2FF00] rounded-lg transition-colors cursor-pointer"
                >
                  <span>Merchandise</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => void logout()}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-medium text-[#9CA3AF] hover:text-white border border-white/10 hover:border-white/25 rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className="font-display text-4xl font-extrabold text-white">
                  {mode === 'login'
                    ? 'Sign In to MV3000'
                    : mode === 'register'
                      ? 'Create Your Account'
                      : 'Recover Password'}
                </h2>
                <p className="text-sm text-[#9CA3AF]">
                  {mode === 'login'
                    ? 'Access your synced merchandise bag and verified community reviews.'
                    : mode === 'register'
                      ? 'Register to submit genuine reviews and manage concept drops.'
                      : 'Enter your registered email to receive a Firebase password reset link.'}
                </p>
              </div>

              {/* Instant One-Click Google Sign-In */}
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogle()}
                className="w-full py-3.5 px-5 rounded-lg bg-[#D2FF00] text-[#08080A] font-bold text-sm hover:bg-[#e0ff4d] disabled:opacity-50 transition-colors flex items-center justify-center gap-2.5 cursor-pointer min-h-[44px]"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Continue with Google (Instant)</span>
              </button>

              <div className="flex items-center gap-3 text-xs text-[#6B7280]">
                <div className="h-px flex-1 bg-white/10" />
                <span>or use email credentials</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              {/* Segmented Auth Mode Switcher */}
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#121316] border border-white/10 rounded-xl">
                {(
                  [
                    { id: 'login', label: 'Sign In' },
                    { id: 'register', label: 'Register' },
                    { id: 'reset', label: 'Recover' },
                  ] as { id: AuthMode; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMode(tab.id);
                      setError(null);
                      setInfoMsg(null);
                    }}
                    className={`py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      mode === tab.id
                        ? 'bg-white text-[#08080A]'
                        : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'register' && (
                  <div className="space-y-1.5">
                    <label htmlFor="auth-name" className="text-xs font-medium text-[#D1D5DB]">
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full bg-[#121316] border border-white/12 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#D2FF00]"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="auth-email" className="text-xs font-medium text-[#D1D5DB]">
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-[#121316] border border-white/12 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#D2FF00]"
                  />
                </div>

                {mode !== 'reset' && (
                  <div className="space-y-1.5">
                    <label htmlFor="auth-password" className="text-xs font-medium text-[#D1D5DB]">
                      Password
                    </label>
                    <input
                      id="auth-password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full bg-[#121316] border border-white/12 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#D2FF00]"
                    />
                  </div>
                )}

                {mode === 'register' && (
                  <div className="space-y-1.5">
                    <label htmlFor="auth-confirm" className="text-xs font-medium text-[#D1D5DB]">
                      Confirm Password
                    </label>
                    <input
                      id="auth-confirm"
                      type="password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full bg-[#121316] border border-white/12 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#6B7280] focus:outline-none focus:border-[#D2FF00]"
                    />
                  </div>
                )}

                {error && (
                  <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/25 rounded-lg p-3 leading-relaxed">
                    {error}
                  </p>
                )}

                {infoMsg && (
                  <p className="text-xs text-[#D2FF00] bg-[#D2FF00]/10 border border-[#D2FF00]/25 rounded-lg p-3 leading-relaxed">
                    {infoMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3.5 px-5 rounded-lg bg-[#181A1F] border border-white/15 hover:border-[#D2FF00] hover:text-[#D2FF00] text-white font-semibold text-sm transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>
                    {busy
                      ? 'Processing...'
                      : mode === 'login'
                        ? 'Sign In with Email'
                        : mode === 'register'
                          ? 'Create Account'
                          : 'Send Reset Link'}
                  </span>
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
