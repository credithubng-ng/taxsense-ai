import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bot, Building2, CheckCircle, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { createPageUrl } from '@/utils';

const fieldClass = 'mt-2 block w-full max-w-xl rounded-xl border border-[#cfc7be] bg-white px-3 py-2.5 text-lg outline-none focus:border-[#8e79df] focus:shadow-[0_0_0_4px_rgba(142,121,223,0.14)]';

function errorMessage(error, fallback) {
  return error?.response?.data?.message || error?.data?.message || error?.message || fallback;
}

export default function Auth() {
  const [mode, setMode] = React.useState('signin');
  const [step, setStep] = React.useState('details');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [error, setError] = React.useState('');
  const [notice, setNotice] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [privacyAcknowledged, setPrivacyAcknowledged] = React.useState(false);
  const [productUpdates, setProductUpdates] = React.useState(false);

  const resetMessages = () => {
    setError('');
    setNotice('');
  };

  const chooseMode = nextMode => {
    setMode(nextMode);
    setStep('details');
    setOtp('');
    resetMessages();
  };

  const finishLogin = () => {
    window.location.assign(createPageUrl('Home'));
  };

  const signInWithProvider = provider => {
    resetMessages();
    base44.auth.loginWithProvider(provider, createPageUrl('Home'));
  };

  const submitDetails = async event => {
    event.preventDefault();
    resetMessages();

    if (mode === 'register' && password !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    if (mode === 'register' && !privacyAcknowledged) {
      setError('Confirm that you have read the privacy notice before creating an account.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'signin') {
        await base44.auth.loginViaEmailPassword(email.trim(), password);
        finishLogin();
        return;
      }

      await base44.auth.register({ email: email.trim(), password });
      setStep('verify');
      setNotice('We sent a 6-digit security code to your email address.');
    } catch (authError) {
      setError(errorMessage(authError, mode === 'signin'
        ? 'We could not sign you in. Check your details and try again.'
        : 'We could not create your account. Check your details and try again.'));
    } finally {
      setBusy(false);
    }
  };

  const verifyAccount = async event => {
    event.preventDefault();
    resetMessages();
    setBusy(true);
    try {
      await base44.auth.verifyOtp({ email: email.trim(), otpCode: otp.trim() });
      await base44.auth.loginViaEmailPassword(email.trim(), password);
      try {
        await base44.functions.invoke('savePrivacyPreferences', {
          notice_acknowledged: true,
          product_updates: productUpdates
        });
      } catch {
        // Account access must not be blocked if preference recording is temporarily unavailable.
      }
      finishLogin();
    } catch (authError) {
      setError(errorMessage(authError, 'The security code is incorrect or has expired.'));
    } finally {
      setBusy(false);
    }
  };

  const resendCode = async () => {
    resetMessages();
    setBusy(true);
    try {
      await base44.auth.resendOtp(email.trim());
      setNotice('A new security code has been sent to your email address.');
    } catch (authError) {
      setError(errorMessage(authError, 'We could not send a new code. Try again.'));
    } finally {
      setBusy(false);
    }
  };

  const requestReset = async event => {
    event.preventDefault();
    resetMessages();
    setBusy(true);
    try {
      await base44.auth.resetPasswordRequest(email.trim());
      setNotice('If an account exists for this email address, password-reset instructions will be sent to it.');
    } catch {
      setNotice('If an account exists for this email address, password-reset instructions will be sent to it.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fbfaf7] text-[#2a2521]">
      <header className="border-b-4 border-[#6c4ee3] bg-[#241d2d] text-white">
        <div className="gov-width-container flex min-h-20 items-center">
          <Link to={createPageUrl('Landing')} className="inline-flex items-center gap-3 font-bold text-white no-underline">
            <span className="grid h-9 w-9 place-items-center border-2 border-white"><Bot className="h-5 w-5" /></span>
            <span className="text-2xl">TaxSense</span>
          </Link>
        </div>
      </header>

      <main className="gov-width-container py-10 sm:py-14">
        <Link to={createPageUrl('Landing')} className="gov-link inline-flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,640px)_minmax(260px,1fr)]">
          <section>
            {step === 'details' && mode !== 'reset' && (
              <>
                <div className="mb-8 flex border-b border-[#b1b4b6]" role="tablist" aria-label="Account access">
                  <button type="button" onClick={() => chooseMode('signin')}
                    className={`border-b-2 px-5 py-3 text-lg font-semibold ${mode === 'signin' ? 'border-[#6c4ee3] text-[#2a2521]' : 'border-transparent text-[#5b3fd0]'}`}>
                    Sign in
                  </button>
                  <button type="button" onClick={() => chooseMode('register')}
                    className={`border-b-2 px-5 py-3 text-lg font-semibold ${mode === 'register' ? 'border-[#6c4ee3] text-[#2a2521]' : 'border-transparent text-[#5b3fd0]'}`}>
                    Create an account
                  </button>
                </div>

                <h1 className="text-4xl font-bold leading-tight">{mode === 'signin' ? 'Sign in to TaxSense' : 'Create your TaxSense account'}</h1>
                <p className="mt-5 text-lg">
                  {mode === 'signin'
                    ? 'Use the email address and password for your TaxSense account.'
                    : 'Create an account to save conversations, calculations and consultant requests.'}
                </p>

                <div className="mt-8">
                  <h2 className="text-xl font-bold">{mode === 'signin' ? 'Use single sign-on' : 'Create an account with single sign-on'}</h2>
                  <div className="mt-4 grid max-w-xl gap-3 sm:grid-cols-2">
                    <button type="button" onClick={() => signInWithProvider('google')}
                      className="inline-flex min-h-12 items-center justify-center gap-3 border-2 border-[#0b0c0c] bg-white px-4 py-2.5 font-bold shadow-[0_2px_0_#0b0c0c] hover:bg-[#f3f2f1] active:translate-y-[2px] active:shadow-none">
                      <span className="text-xl font-bold text-[#4285f4]" aria-hidden="true">G</span>
                      Continue with Google
                    </button>
                    <button type="button" onClick={() => signInWithProvider('microsoft')}
                      className="inline-flex min-h-12 items-center justify-center gap-3 border-2 border-[#0b0c0c] bg-white px-4 py-2.5 font-bold shadow-[0_2px_0_#0b0c0c] hover:bg-[#f3f2f1] active:translate-y-[2px] active:shadow-none">
                      <span className="grid grid-cols-2 gap-0.5" aria-hidden="true">
                        <i className="h-2 w-2 bg-[#f25022]" /><i className="h-2 w-2 bg-[#7fba00]" />
                        <i className="h-2 w-2 bg-[#00a4ef]" /><i className="h-2 w-2 bg-[#ffb900]" />
                      </span>
                      Continue with Microsoft
                    </button>
                  </div>
                  <button type="button" onClick={() => signInWithProvider('sso')}
                    className="gov-link mt-5 inline-flex items-center gap-2 font-bold">
                    <Building2 className="h-5 w-5" /> Sign in with your organisation
                  </button>
                  <p className="mt-5 max-w-xl text-sm leading-6 text-[#505a5f]">By continuing with a sign-in provider, you acknowledge the <Link to={createPageUrl('Privacy')} className="gov-link">TaxSense privacy notice</Link>.</p>
                  <div className="my-8 flex max-w-xl items-center gap-4" aria-hidden="true">
                    <span className="h-px flex-1 bg-[#b1b4b6]" />
                    <span className="font-bold text-[#505a5f]">or use email</span>
                    <span className="h-px flex-1 bg-[#b1b4b6]" />
                  </div>
                </div>

                {error && <div className="mt-7 border-l-[5px] border-[#d4351c] bg-[#f3f2f1] p-4" role="alert"><strong>There is a problem</strong><p className="mt-1">{error}</p></div>}

                <form onSubmit={submitDetails} className="mt-8 space-y-7">
                  <label className="block font-bold">
                    Email address
                    <span className="mt-1 block font-normal text-[#505a5f]">We will only use this to provide and secure your account.</span>
                    <input className={fieldClass} type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required />
                  </label>

                  <label className="block font-bold">
                    Password
                    {mode === 'register' && <span className="mt-1 block font-normal text-[#505a5f]">Use at least 8 characters and avoid a password used elsewhere.</span>}
                    <input className={fieldClass} type="password" minLength={8} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={event => setPassword(event.target.value)} required />
                  </label>

                  {mode === 'register' && (
                    <>
                      <label className="block font-bold">
                        Confirm password
                        <input className={fieldClass} type="password" minLength={8} autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} required />
                      </label>
                      <label className="flex max-w-xl items-start gap-3 font-normal">
                        <input type="checkbox" checked={privacyAcknowledged} onChange={event => setPrivacyAcknowledged(event.target.checked)} className="mt-1 h-6 w-6 accent-[#1d70b8]" required />
                        <span>I have read the <Link to={createPageUrl('Privacy')} className="gov-link">privacy notice</Link> and understand how my information is used to provide TaxSense.</span>
                      </label>
                      <label className="flex max-w-xl items-start gap-3 font-normal">
                        <input type="checkbox" checked={productUpdates} onChange={event => setProductUpdates(event.target.checked)} className="mt-1 h-6 w-6 accent-[#1d70b8]" />
                        <span><strong>Optional:</strong> send me TaxSense product updates. I can withdraw this choice at any time.</span>
                      </label>
                    </>
                  )}

                  <button className="premium-button text-lg" disabled={busy}>
                    {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
                    {mode === 'signin' ? 'Sign in' : 'Continue'}
                  </button>
                </form>

                {mode === 'signin' && (
                  <button type="button" onClick={() => chooseMode('reset')} className="gov-link mt-7">Forgotten your password?</button>
                )}
              </>
            )}

            {step === 'verify' && (
              <>
                <h1 className="text-4xl font-bold leading-tight">Check your email</h1>
                <p className="mt-5 text-lg">Enter the security code sent to <strong>{email}</strong>.</p>
                {notice && <div className="gov-inset mt-7" role="status">{notice}</div>}
                {error && <div className="mt-7 border-l-[5px] border-[#d4351c] bg-[#f3f2f1] p-4" role="alert"><strong>There is a problem</strong><p className="mt-1">{error}</p></div>}
                <form onSubmit={verifyAccount} className="mt-8 space-y-7">
                  <label className="block font-bold">
                    Security code
                    <span className="mt-1 block font-normal text-[#505a5f]">The code contains 6 digits.</span>
                    <input className={`${fieldClass} max-w-48 tracking-[0.25em]`} type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, ''))} required />
                  </label>
                  <button className="premium-button text-lg" disabled={busy}>{busy && <Loader2 className="h-5 w-5 animate-spin" />}Confirm and continue</button>
                </form>
                <div className="mt-7 flex flex-wrap gap-5">
                  <button type="button" onClick={resendCode} className="gov-link" disabled={busy}>Send a new code</button>
                  <button type="button" onClick={() => setStep('details')} className="gov-link">Change email address</button>
                </div>
              </>
            )}

            {step === 'details' && mode === 'reset' && (
              <>
                <h1 className="text-4xl font-bold leading-tight">Reset your password</h1>
                <p className="mt-5 text-lg">Enter your email address and we will send instructions if it matches a TaxSense account.</p>
                {notice && <div className="mt-7 flex items-start gap-3 border-l-[5px] border-[#00703c] bg-[#f3f2f1] p-4" role="status"><CheckCircle className="mt-0.5 h-5 w-5 text-[#00703c]" /><p>{notice}</p></div>}
                <form onSubmit={requestReset} className="mt-8 space-y-7">
                  <label className="block font-bold">Email address<input className={fieldClass} type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} required /></label>
                  <button className="premium-button text-lg" disabled={busy}>{busy && <Loader2 className="h-5 w-5 animate-spin" />}Send reset instructions</button>
                </form>
                <button type="button" onClick={() => chooseMode('signin')} className="gov-link mt-7">Return to sign in</button>
              </>
            )}
          </section>

          <aside className="h-fit rounded-2xl border border-[#ded7cf] bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">Your account</h2>
            <ul className="mt-4 list-disc space-y-3 pl-5">
              <li>keeps your tax conversations together</li>
              <li>saves your calculation history</li>
              <li>protects access with email verification</li>
              <li>supports Google, Microsoft and organisational sign-in</li>
            </ul>
            <p className="gov-inset mt-6">TaxSense is an independent service. It is not a government account or tax-authority login.</p>
          </aside>
        </div>
      </main>

      <footer className="mt-12 border-t border-[#ded7cf] bg-[#f4f0eb]">
        <div className="gov-width-container py-8 text-sm text-[#505a5f]">
          <p>Do not share your password or security code with anyone.</p>
          <Link to={createPageUrl('Privacy')} className="gov-link mt-3 inline-block">Privacy notice</Link>
        </div>
      </footer>
    </div>
  );
}
