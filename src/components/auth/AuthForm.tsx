'use client';

import { useId, useState } from 'react';
import { motion, AnimatePresence, useAnimationControls, type Transition } from 'framer-motion';
import { useSignIn, useSignUp } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';

type Mode = 'sign-in' | 'sign-up' | 'verify';

function clerkErrorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'errors' in err) {
    const errors = (err as { errors?: Array<{ message?: string }> }).errors;
    if (errors?.[0]?.message) return errors[0].message;
  }
  return fallback;
}

const springTab: Transition = { type: 'spring', stiffness: 500, damping: 40, mass: 0.6 };
const easeOut: Transition = { duration: 0.22, ease: [0.16, 1, 0.3, 1] };

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const fieldVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: easeOut },
};

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden>
      <path fill="#EA4335" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  return (
    <motion.div variants={fieldVariants} className="space-y-1.5">
      <label htmlFor={id} className="block font-mono text-[11px] uppercase tracking-wider text-white/40">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          {...props}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          className="w-full border-0 border-b border-border-theme bg-transparent px-0 py-2.5 text-[15px] text-white placeholder-white/25 outline-none transition-colors"
        />
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -bottom-px h-[1.5px] origin-left bg-accent-primary"
          initial={false}
          animate={{ scaleX: focused ? 1 : 0 }}
          transition={easeOut}
        />
      </div>
    </motion.div>
  );
}

interface AuthFormProps {
  initialMode: 'sign-in' | 'sign-up';
}

export function AuthForm({ initialMode }: AuthFormProps) {
  const { isLoaded: signInLoaded, signIn, setActive: setActiveSignIn } = useSignIn();
  const { isLoaded: signUpLoaded, signUp, setActive: setActiveSignUp } = useSignUp();
  const router = useRouter();

  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const shakeControls = useAnimationControls();

  const fail = (message: string) => {
    setError(message);
    shakeControls.start({ x: [0, -6, 6, -4, 4, 0], transition: { duration: 0.35 } });
  };

  const switchMode = (next: 'sign-in' | 'sign-up') => {
    if (next === mode) return;
    setError('');
    setMode(next);
    router.replace(next === 'sign-in' ? '/sign-in' : '/sign-up');
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signInLoaded) return;
    setIsLoading(true);
    setError('');
    try {
      const result = await signIn.create({ identifier: email, password });
      if (result.status === 'complete') {
        await setActiveSignIn({ session: result.createdSessionId });
        router.push('/dashboard');
      } else {
        fail('Sign in incomplete — try again.');
      }
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpLoaded) return;
    setIsLoading(true);
    setError('');
    try {
      await signUp.create({ firstName, lastName, emailAddress: email, password });
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setMode('verify');
    } catch (err) {
      fail(clerkErrorMessage(err, 'Something went wrong.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpLoaded) return;
    setIsLoading(true);
    setError('');
    try {
      const result = await signUp.attemptEmailAddressVerification({ code });
      if (result.status === 'complete') {
        await setActiveSignUp({ session: result.createdSessionId });
        router.push('/onboarding');
      } else {
        fail('Verification incomplete — try again.');
      }
    } catch (err) {
      fail(clerkErrorMessage(err, 'Invalid code.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogle = async () => {
    const isSignUp = mode === 'sign-up';
    const client = isSignUp ? signUp : signIn;
    const loaded = isSignUp ? signUpLoaded : signInLoaded;
    if (!loaded || !client) return;
    setIsLoading(true);
    setError('');
    try {
      await client.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: isSignUp ? '/sign-up/sso-callback' : '/sign-in/sso-callback',
        redirectUrlComplete: isSignUp ? '/onboarding' : '/dashboard',
      });
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Something went wrong.');
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      {mode !== 'verify' && (
        <div className="relative mb-10 flex rounded-full border border-border-theme p-1 text-sm font-medium">
          {(['sign-in', 'sign-up'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => switchMode(m)}
              className="relative z-10 flex-1 rounded-full py-2 text-center transition-colors"
            >
              {mode === m && (
                <motion.span
                  layoutId="auth-toggle-pill"
                  transition={springTab}
                  className="absolute inset-0 -z-10 rounded-full bg-accent-primary"
                />
              )}
              <span className={mode === m ? 'text-white' : 'text-white/45'}>
                {m === 'sign-in' ? 'Sign in' : 'Sign up'}
              </span>
            </button>
          ))}
        </div>
      )}

      <motion.div layout transition={easeOut}>
        <AnimatePresence mode="wait" initial={false}>
          {mode === 'sign-in' && (
            <motion.form
              key="sign-in"
              variants={stagger}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
              onSubmit={handleSignIn}
              className="space-y-5"
            >
              <Field
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
              <Field
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />

              <ErrorMessage error={error} />

              <motion.button
                type="submit"
                disabled={isLoading}
                animate={shakeControls}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="w-full rounded-full bg-accent-primary py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                {isLoading ? 'Signing in…' : 'Continue'}
              </motion.button>

              <GoogleButton onClick={handleGoogle} disabled={isLoading} />
            </motion.form>
          )}

          {mode === 'sign-up' && (
            <motion.form
              key="sign-up"
              variants={stagger}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
              onSubmit={handleSignUp}
              className="space-y-5"
            >
              <div className="grid grid-cols-2 gap-4">
                <Field
                  label="First name"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  disabled={isLoading}
                />
                <Field
                  label="Last name"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
              <Field
                label="Email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
              <Field
                label="Password"
                type="password"
                placeholder="8+ characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />

              <ErrorMessage error={error} />

              <motion.button
                type="submit"
                disabled={isLoading}
                animate={shakeControls}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="w-full rounded-full bg-accent-primary py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                {isLoading ? 'Creating account…' : 'Continue'}
              </motion.button>

              <GoogleButton onClick={handleGoogle} disabled={isLoading} />
            </motion.form>
          )}

          {mode === 'verify' && (
            <motion.form
              key="verify"
              variants={stagger}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
              onSubmit={handleVerify}
              className="space-y-5"
            >
              <motion.div variants={fieldVariants} className="space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-wider text-white/40">Verify email</p>
                <p className="text-sm text-white/60">
                  Code sent to <span className="text-white/85">{email}</span>
                </p>
              </motion.div>

              <Field
                label="Code"
                placeholder="000000"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
                disabled={isLoading}
                className="text-center font-mono tracking-[0.4em]"
                inputMode="numeric"
              />

              <ErrorMessage error={error} />

              <motion.button
                type="submit"
                disabled={isLoading}
                animate={shakeControls}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="w-full rounded-full bg-accent-primary py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                {isLoading ? 'Verifying…' : 'Verify'}
              </motion.button>

              <motion.p variants={fieldVariants} className="text-center text-sm text-white/40">
                Didn&apos;t get a code?{' '}
                <button
                  type="button"
                  className="text-accent-primary font-medium hover:underline"
                  onClick={() => signUp?.prepareEmailAddressVerification({ strategy: 'email_code' })}
                >
                  Resend
                </button>
              </motion.p>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function ErrorMessage({ error }: { error: string }) {
  return (
    <AnimatePresence>
      {error && (
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={easeOut}
          className="overflow-hidden text-sm text-offside"
        >
          {error}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function GoogleButton({ onClick, disabled }: { onClick: () => void; disabled: boolean }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      className="flex w-full items-center justify-center gap-3 rounded-full border border-border-theme py-3 text-sm font-medium text-white/80 disabled:opacity-60"
    >
      <GoogleIcon />
      Continue with Google
    </motion.button>
  );
}
