'use client';

// ═══════════════════════════════════════
// Sign In
// ═══════════════════════════════════════
// Two real paths, both verified server-side against hashed credentials:
//
//   PIN login   — staff code + PIN, for cashiers at the counter
//   Email login — email + password, for managers and the owner
//
// There are no demo credentials on this screen and none in the codebase. The
// session is set as an httpOnly, signed cookie by the API; nothing sensitive
// is written to document.cookie or to localStorage.

import { useState, useRef, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { api, ApiClientError } from '@/lib/api-client';
import Image from 'next/image';
import { KeyRound, Mail, Lock, ShieldCheck, Loader2, Delete, User, Wifi, Printer, Receipt } from 'lucide-react';

interface LoginResult {
  user: { id: string; name: string; role: string };
  redirectTo: string;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect');

  const [activeTab, setActiveTab] = useState<'pin' | 'email'>('pin');

  const [staffCode, setStaffCode] = useState('');
  const [pin, setPin] = useState('');
  const [pinLoading, setPinLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);

  const staffCodeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (activeTab === 'pin') staffCodeRef.current?.focus();
  }, [activeTab]);

  /**
   * Only follow a redirect that is a path on this origin. Accepting an
   * arbitrary `redirect` value would be an open-redirect.
   */
  function safeRedirect(fallback: string): string {
    if (redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
      return redirectParam;
    }
    return fallback;
  }

  const submitPin = async (pinValue: string) => {
    if (!staffCode.trim()) {
      toast.error('Enter your staff code');
      staffCodeRef.current?.focus();
      return;
    }
    if (pinValue.length < 4) {
      toast.error('Enter your PIN');
      return;
    }

    setPinLoading(true);
    try {
      const result = await api.post<LoginResult>('/api/auth/pin-login', {
        staffCode: staffCode.trim(),
        pin: pinValue,
      });
      toast.success(`Welcome, ${result.user.name}`);
      router.push(safeRedirect(result.redirectTo));
      router.refresh();
    } catch (error) {
      const err = error as ApiClientError;
      toast.error(err.message, { duration: err.code === 'ACCOUNT_LOCKED' ? 10000 : 5000 });
      setPin('');
    } finally {
      setPinLoading(false);
    }
  };

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailLoading(true);
    try {
      const result = await api.post<LoginResult>('/api/auth/email-login', { email, password });
      toast.success(`Welcome back, ${result.user.name}`);
      router.push(safeRedirect(result.redirectTo));
      router.refresh();
    } catch (error) {
      toast.error((error as ApiClientError).message);
      setPassword('');
    } finally {
      setEmailLoading(false);
    }
  };

  const pressDigit = (digit: string) => {
    if (pin.length >= 6) return;
    setPin((prev) => prev + digit);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] bg-background">
      {/* ── Brand panel (large screens) ── */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-white px-14 py-12">
        <HexOutline className="absolute -right-24 -bottom-24 w-[420px] opacity-[0.07]" />
        <HexOutline className="absolute right-12 -top-24 w-[200px] opacity-[0.05]" />

        <Image
          src="/brand/maxxcity-mart-logo.png"
          alt="MaxxCity Mart — maxx saving, maxx value"
          width={900}
          height={308}
          priority
          className="relative w-full max-w-[440px] h-auto mix-blend-multiply"
        />

        <div className="relative max-w-md">
          <h1 className="font-brand text-4xl font-bold leading-tight text-brand-ink">
            Every bill, <span className="text-brand-blue">fast</span> and{' '}
            <span className="text-brand-green">right</span>.
          </h1>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Billing, stock and reports for the MaxxCity Mart counter — and it keeps
            billing even when the internet drops.
          </p>
          <ul className="mt-8 space-y-3 text-sm">
            {[
              { icon: Receipt, text: 'One-tap billing with gift packing' },
              { icon: Wifi, text: 'Works offline, syncs when back online' },
              { icon: Printer, text: 'Thermal and browser printing' },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-brand-ink/80">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-blue/10 text-brand-blue">
                  <Icon className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="brand-rule w-24 rounded-full mb-3" />
          <p className="text-xs text-muted-foreground">
            MaxxCity Mart © {new Date().getFullYear()} · Adilabad, Telangana
          </p>
        </div>
      </aside>

      {/* ── Sign-in ── */}
      <main className="relative flex items-center justify-center overflow-hidden bg-brand-gradient p-4 sm:p-8">
        <HexOutline tone="white" className="absolute -right-20 -top-24 w-[360px] opacity-10" />
        <HexOutline tone="white" className="absolute -left-24 -bottom-28 w-[300px] opacity-10" />

        <div className="relative z-10 w-full max-w-md">
          {/* Compact brand header for small screens, where the panel is hidden. */}
          <div className="lg:hidden mb-6 flex justify-center">
            <div className="rounded-2xl bg-white px-6 py-4 shadow-xl">
              <Image
                src="/brand/maxxcity-mart-logo.png"
                alt="MaxxCity Mart"
                width={900}
                height={308}
                priority
                className="w-64 h-auto"
              />
            </div>
          </div>

          <Card className="border-0 shadow-2xl shadow-brand-deep/30">
            <CardHeader className="pb-4 text-center">
              <CardTitle className="font-brand text-2xl font-bold text-brand-ink">Welcome back</CardTitle>
              <p className="text-sm text-muted-foreground">Sign in to start billing</p>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'pin' | 'email')}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="pin" className="gap-2">
                    <KeyRound className="w-4 h-4" /> Staff PIN
                  </TabsTrigger>
                  <TabsTrigger value="email" className="gap-2">
                    <Mail className="w-4 h-4" /> Email
                  </TabsTrigger>
                </TabsList>

                {/* ─── PIN ─── */}
                <TabsContent value="pin" className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="staff-code">Staff Code</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="staff-code"
                        ref={staffCodeRef}
                        value={staffCode}
                        onChange={(e) => setStaffCode(e.target.value.toUpperCase())}
                        placeholder="e.g. RAVI01"
                        maxLength={16}
                        className="pl-10 font-mono font-semibold"
                        autoComplete="username"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pin-input">PIN</Label>
                    <Input
                      id="pin-input"
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') void submitPin(pin);
                      }}
                      placeholder="••••"
                      className="text-center text-2xl tracking-[0.5em] font-bold h-14"
                      autoComplete="current-password"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 max-w-[260px] mx-auto">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                      <Button
                        key={d}
                        type="button"
                        variant="outline"
                        className="h-13 py-3 text-xl font-semibold hover:bg-primary hover:text-primary-foreground"
                        onClick={() => pressDigit(d)}
                        disabled={pinLoading}
                      >
                        {d}
                      </Button>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      className="h-13 py-3"
                      onClick={() => setPin((p) => p.slice(0, -1))}
                      disabled={pinLoading}
                      aria-label="Delete last digit"
                    >
                      <Delete className="w-5 h-5" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-13 py-3 text-xl font-semibold hover:bg-primary hover:text-primary-foreground"
                      onClick={() => pressDigit('0')}
                      disabled={pinLoading}
                    >
                      0
                    </Button>
                    <Button
                      type="button"
                      className="h-13 py-3 bg-brand-green hover:bg-brand-green-dark"
                      onClick={() => void submitPin(pin)}
                      disabled={pinLoading || pin.length < 4 || !staffCode}
                      aria-label="Sign in"
                    >
                      {pinLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <ShieldCheck className="w-5 h-5" />
                      )}
                    </Button>
                  </div>
                </TabsContent>

                {/* ─── Email ─── */}
                <TabsContent value="email">
                  <form onSubmit={submitEmail} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10"
                          autoComplete="username"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="password"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-10"
                          autoComplete="current-password"
                          required
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-primary hover:bg-primary/90 h-12 text-base"
                      disabled={emailLoading}
                    >
                      {emailLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Signing in…
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 mr-2" /> Sign In
                        </>
                      )}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <p className="text-center text-white/70 text-xs mt-6 lg:hidden">
            MaxxCity Mart © {new Date().getFullYear()} · Adilabad, Telangana
          </p>
        </div>
      </main>
    </div>
  );
}

/** The logo's hexagon outline, used as quiet background texture. */
function HexOutline({ className, tone = 'brand' }: { className?: string; tone?: 'brand' | 'white' }) {
  const id = tone === 'white' ? 'hex-white' : 'hex-brand';
  return (
    <svg viewBox="0 0 200 220" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tone === 'white' ? '#FFFFFF' : '#0271D0'} />
          <stop offset="1" stopColor={tone === 'white' ? '#FFFFFF' : '#058D4C'} />
        </linearGradient>
      </defs>
      <path
        d="M100 8 L188 58 L188 162 L100 212 L12 162 L12 58 Z"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth="10"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-brand-gradient">
          <Loader2 className="w-8 h-8 animate-spin text-white" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
