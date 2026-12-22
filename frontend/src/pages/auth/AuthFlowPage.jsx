import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  BookUser,
  ChevronRight,
  CheckCircle2,
  Fingerprint,
  Loader2,
  LogOut,
  Mail,
  Smartphone,
} from 'lucide-react';
import { toast } from 'sonner';
import { IgAuthShell } from '../../components/auth/IgAuthShell';
import { IgInput } from '../../components/auth/IgInput';
import { IgActionSheet } from '../../components/auth/IgActionSheet';
import { DobField, calculateAge, isFutureDate } from '../../components/auth/DobField';
import { AuthInfoSheet } from '../../components/auth/AuthInfoSheets';
import { OtpInput } from '../../components/auth/OtpInput';
import { VerveLogo } from '../../components/common/VerveLogo';
import { Avatar } from '../../components/common/Avatar';
import { getPasswordStrength } from '../../utils/formatters';
import { authService, DEMO_OTP_CODE } from '../../services/authService';
import { mockService } from '../../services/mockService';
import { isPasskeySupported } from '../../services/passkeyService';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { BRAND } from '../../config/brand';

const DEFAULT_DOB = () => {
  const today = new Date();
  return {
    day: today.getDate(),
    month: today.getMonth(),
    year: today.getFullYear(),
  };
};

// Complete Instagram-style authentication flow for VERVE.
// Steps: accounts | login | signup-contact | signup-otp | signup-password |
//        signup-dob | signup-name | signup-username | signup-terms |
//        signup-permissions | forgot | signed-in
export function AuthFlowPage({ initialStep = 'accounts' }) {
  const { accounts, loginSuccess, logout, addSavedAccount } = useAuth();
  const { users } = useApp();

  const [step, setStep] = useState(initialStep);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  // Saved-in-session sheets
  const [infoTopic, setInfoTopic] = useState(null);
  const [codeSheetOpen, setCodeSheetOpen] = useState(false);
  const [moreLoginOpen, setMoreLoginOpen] = useState(false);

  // Login form state
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Signup wizard state
  const [contactMode, setContactMode] = useState('mobile'); // 'mobile' | 'email'
  const [contactValue, setContactValue] = useState('');
  const [contactError, setContactError] = useState('');

  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);

  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [saveLoginInfo, setSaveLoginInfo] = useState(true);

  const [dob, setDob] = useState(DEFAULT_DOB);
  const [dobError, setDobError] = useState('');

  const [fullName, setFullName] = useState('');
  const [nameError, setNameError] = useState('');

  const [username, setUsername] = useState('');
  const [usernameStatus, setUsernameStatus] = useState(null);
  const [usernameError, setUsernameError] = useState('');

  const [allowNotifications, setAllowNotifications] = useState(true);
  const [allowContacts, setAllowContacts] = useState(false);

  // Forgot password state
  const [forgotStage, setForgotStage] = useState('find'); // find | code | reset
  const [forgotTarget, setForgotTarget] = useState('');
  const [forgotCode, setForgotCode] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotError, setForgotError] = useState('');

  // Final signed-in profile summary
  const [activeProfile, setActiveProfile] = useState(null);

  const goTo = (nextStep) => {
    setHistory((prev) => [...prev, step]);
    setStep(nextStep);
  };

  const goBack = () => {
    if (history.length === 0) {
      setStep('accounts');
      return;
    }
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setStep(prev);
  };

  // Resend OTP countdown timer
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setInterval(() => setResendTimer((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [resendTimer]);

  // Live username availability check
  useEffect(() => {
    if (step !== 'signup-username') return;
    if (!username.trim() || username.trim().length < 3) {
      setUsernameStatus(null);
      return;
    }
    let cancelled = false;
    setUsernameStatus('checking');
    const timer = setTimeout(async () => {
      const res = await mockService.checkUsernameAvailability(username, users);
      if (cancelled) return;
      if (res.available) {
        setUsernameStatus('available');
        setUsernameError('');
      } else {
        setUsernameStatus('error');
        setUsernameError(res.reason);
      }
    }, 320);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [username, step, users]);

  // Suggest username based on email/name when entering username step
  const suggestUsernameFromInput = () => {
    if (username) return;
    if (contactMode === 'email' && contactValue.includes('@')) {
      setUsername(contactValue.split('@')[0].replace(/[^a-zA-Z0-9._]/g, '').toLowerCase());
    } else if (fullName.trim()) {
      setUsername(
        `${fullName.trim().toLowerCase().replace(/\s+/g, '.')}${Math.floor(10 + Math.random() * 89)}`
      );
    } else {
      setUsername(`verve.${Math.floor(1000 + Math.random() * 8999)}`);
    }
  };

  // Handlers
  const handleSelectSavedAccount = (account) => {
    loginSuccess(account);
    setActiveProfile(account);
    goTo('signed-in');
    toast.success(`Logged in as @${account.username}`);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginId.trim()) {
      setLoginError('Enter your username, email address, or mobile number.');
      return;
    }
    if (loginPassword.length < 6) {
      setLoginError('Password must be at least 6 characters.');
      return;
    }
    setLoginError('');
    setLoading(true);
    try {
      const res = await authService.login({ identifier: loginId, password: loginPassword });
      loginSuccess(res.user);
      setActiveProfile(res.user);
      goTo('signed-in');
      toast.success('Welcome back to VERVE');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasskey = () => {
    if (!isPasskeySupported()) {
      toast.error('Passkeys are not supported in this browser.');
      return;
    }
    toast.info('Passkey verification requires backend WebAuthn challenge setup. Using preview login.');
    loginSuccess(accounts[0]);
    setActiveProfile(accounts[0]);
    setMoreLoginOpen(false);
    goTo('signed-in');
  };

  const handleContactNext = async (e) => {
    e.preventDefault();
    const cleaned = contactValue.trim();
    if (!cleaned) {
      setContactError(
        contactMode === 'mobile'
          ? 'Enter a valid mobile number.'
          : 'Enter a valid email address.'
      );
      return;
    }
    if (contactMode === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setContactError('Enter a valid email address.');
      return;
    }
    if (contactMode === 'mobile' && cleaned.replace(/\D/g, '').length < 7) {
      setContactError('Enter a valid mobile number with at least 7 digits.');
      return;
    }
    setContactError('');
    setLoading(true);
    try {
      await authService.sendOtp({ channel: contactMode === 'mobile' ? 'sms' : 'email', target: cleaned });
      setResendTimer(30);
      setOtp('');
      setOtpError('');
      toast.success(`Code sent to ${cleaned} (preview: ${DEMO_OTP_CODE})`);
      goTo('signup-otp');
    } catch (err) {
      setContactError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendTimer > 0) return;
    setCodeSheetOpen(false);
    await authService.sendOtp({
      channel: contactMode === 'mobile' ? 'sms' : 'email',
      target: contactValue,
    });
    setResendTimer(30);
    toast.success(`New code sent (preview: ${DEMO_OTP_CODE})`);
  };

  const handleOtpNext = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setOtpError('Enter the 6-digit confirmation code.');
      return;
    }
    setOtpError('');
    setLoading(true);
    try {
      await authService.verifyOtp({
        channel: contactMode === 'mobile' ? 'sms' : 'email',
        target: contactValue,
        code: otp,
      });
      toast.success('Confirmed');
      goTo('signup-password');
    } catch (err) {
      setOtpError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordNext = (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setPasswordError('Create a password with at least 6 characters.');
      return;
    }
    setPasswordError('');
    goTo('signup-dob');
  };

  const handleDobNext = () => {
    const age = calculateAge(dob.day, dob.month, dob.year);
    if (isFutureDate(dob.day, dob.month, dob.year) || age < 13) {
      setDobError(
        "It looks like you've entered the wrong info. Please make sure that you use your real date of birth."
      );
      return;
    }
    setDobError('');
    goTo('signup-name');
  };

  const handleNameNext = (e) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setNameError('Enter your full name.');
      return;
    }
    setNameError('');
    suggestUsernameFromInput();
    goTo('signup-username');
  };

  const handleUsernameNext = (e) => {
    e.preventDefault();
    const clean = username.trim();
    if (clean.length < 3 || !/^[a-zA-Z0-9._]+$/.test(clean)) {
      setUsernameError('Use at least 3 letters, numbers, dots, or underscores.');
      return;
    }
    if (usernameStatus === 'error') return;
    setUsernameError('');
    goTo('signup-terms');
  };

  const handleFinishSignup = () => {
    const newProfile = {
      id: `u-${Date.now()}`,
      username: username.trim().toLowerCase(),
      fullName: fullName.trim(),
      email: contactMode === 'email' ? contactValue.trim() : `${username.trim()}@verve.social`,
      phone: contactMode === 'mobile' ? contactValue.trim() : '',
      dob,
      age: calculateAge(dob.day, dob.month, dob.year),
      avatar: null,
      avatarBg: 'from-[#481C37] to-[#A83D68]',
      permissions: { notifications: allowNotifications, contacts: allowContacts },
    };
    if (saveLoginInfo && addSavedAccount) {
      addSavedAccount(newProfile);
    }
    loginSuccess(newProfile);
    setActiveProfile(newProfile);
    goTo('signed-in');
    toast.success(`Welcome to ${BRAND.name}, @${newProfile.username}!`);
  };

  const handleForgotNext = async (e) => {
    e.preventDefault();
    setForgotError('');
    if (forgotStage === 'find') {
      if (!forgotTarget.trim()) {
        setForgotError('Enter your username, email address, or mobile number.');
        return;
      }
      setLoading(true);
      await authService.sendOtp({ channel: 'email', target: forgotTarget });
      setLoading(false);
      toast.success(`Recovery code sent (preview: ${DEMO_OTP_CODE})`);
      setForgotStage('code');
      return;
    }
    if (forgotStage === 'code') {
      if (forgotCode !== DEMO_OTP_CODE) {
        setForgotError(`Incorrect code. Try ${DEMO_OTP_CODE} in preview mode.`);
        return;
      }
      setForgotStage('reset');
      return;
    }
    if (forgotNewPassword.length < 6) {
      setForgotError('Use at least 6 characters.');
      return;
    }
    toast.success('Password updated successfully');
    setForgotStage('find');
    setForgotTarget('');
    setForgotCode('');
    setForgotNewPassword('');
    setStep('login');
  };

  const alreadyHaveAccountLink = (
    <button
      type="button"
      onClick={() => {
        setHistory([]);
        setStep('accounts');
      }}
      className="w-full py-2 text-sm font-medium text-[#D77F91] dark:text-[#E59AAA] hover:underline cursor-pointer"
    >
      I already have an account
    </button>
  );

  // Reusable primary & secondary pill buttons matching screenshot geometry
  const primaryBtn =
    'w-full h-[46px] rounded-full bg-[#A83D68] hover:bg-[#93325A] active:scale-[0.99] text-[#FAF3EC] text-[15px] font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer';
  const secondaryBtn =
    'w-full h-[46px] rounded-full border border-[#CFC2B8] dark:border-[#49464D] bg-transparent hover:bg-black/5 dark:hover:bg-white/5 text-[#171619] dark:text-[#FAF3EC] text-[15px] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer';
  const outlinedAccentBtn =
    'w-full h-[46px] rounded-full border border-[#A83D68] dark:border-[#D77F91] text-[#A83D68] dark:text-[#E59AAA] hover:bg-[#A83D68]/10 text-[15px] font-medium flex items-center justify-center transition-colors cursor-pointer';

  const pwStrength = getPasswordStrength(password);

  // ================= RENDER STEPS =================

  if (step === 'accounts') {
    return (
      <IgAuthShell
        showBack={false}
        showMenu
        showBrandFooter
        bottomSlot={
          <button
            type="button"
            onClick={() => {
              setContactMode('mobile');
              setContactValue('');
              setContactError('');
              goTo('signup-contact');
            }}
            className={outlinedAccentBtn}
          >
            Create new account
          </button>
        }
      >
        <div className="flex-1 flex flex-col justify-center gap-6">
          <div className="flex justify-center">
            <VerveLogo size="hero" />
          </div>

          <div className="space-y-3">
            {accounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => handleSelectSavedAccount(acc)}
                className="w-full flex items-center justify-between gap-3.5 px-4 py-3.5 rounded-[18px] bg-white dark:bg-[#242327] border border-[#E5D9CF] dark:border-[#343238] hover:border-[#A83D68] dark:hover:border-[#6A4A5A] transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar user={acc} size="lg" />
                  <div className="min-w-0">
                    <div className="text-[16px] font-semibold truncate">{acc.username}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[#6E5664] dark:text-[#B4ACB2]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D77F91] shrink-0" />
                      <span>New notifications</span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#8A7480] dark:text-[#9E97A1] shrink-0" />
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setLoginError('');
                goTo('login');
              }}
              className="w-full h-[46px] mt-1 rounded-full bg-[#EDE3DA] dark:bg-[#323136] hover:bg-[#E2D4C8] dark:hover:bg-[#3C3B41] text-[15px] font-medium transition-colors cursor-pointer"
            >
              Use another profile
            </button>
          </div>
        </div>
      </IgAuthShell>
    );
  }

  if (step === 'login') {
    return (
      <IgAuthShell
        showBack
        onBack={goBack}
        showBrandFooter
        bottomSlot={
          <button
            type="button"
            onClick={() => {
              setContactMode('mobile');
              goTo('signup-contact');
            }}
            className={outlinedAccentBtn}
          >
            Create new account
          </button>
        }
      >
        <div className="flex-1 flex flex-col justify-center gap-6">
          <div className="flex justify-center">
            <VerveLogo size="hero" />
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <IgInput
              id="login-id"
              label="Username, email address or mobile number"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
            />
            <IgInput
              id="login-pw"
              label="Password"
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              error={loginError}
            />
            <button type="submit" disabled={loading} className={`${primaryBtn} mt-1`}>
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Log in
            </button>
          </form>

          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setForgotStage('find');
                setForgotError('');
                goTo('forgot');
              }}
              className="text-sm font-medium text-[#171619] dark:text-[#FAF3EC] hover:underline cursor-pointer"
            >
              Forgotten password?
            </button>
            <button
              type="button"
              onClick={() => setMoreLoginOpen(true)}
              className="text-xs font-medium text-[#A83D68] dark:text-[#E59AAA] hover:underline cursor-pointer"
            >
              More sign-in options
            </button>
          </div>
        </div>

        <IgActionSheet
          open={moreLoginOpen}
          onClose={() => setMoreLoginOpen(false)}
          title="Other ways to log in"
        >
          <div className="rounded-2xl border border-[#E5D9CF] dark:border-[#3A3640] overflow-hidden divide-y divide-[#E5D9CF] dark:divide-[#3A3640]">
            <button
              type="button"
              onClick={handlePasskey}
              className="w-full px-4 py-3.5 flex items-center gap-3 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
            >
              <Fingerprint className="w-4 h-4 text-[#D77F91]" />
              Sign in with passkey
            </button>
            <button
              type="button"
              onClick={() => {
                setMoreLoginOpen(false);
                setContactMode('email');
                goTo('signup-contact');
              }}
              className="w-full px-4 py-3.5 flex items-center gap-3 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
            >
              <Mail className="w-4 h-4 text-[#D77F91]" />
              Continue with email OTP
            </button>
            <button
              type="button"
              onClick={() => {
                setMoreLoginOpen(false);
                setContactMode('mobile');
                goTo('signup-contact');
              }}
              className="w-full px-4 py-3.5 flex items-center gap-3 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
            >
              <Smartphone className="w-4 h-4 text-[#D77F91]" />
              Continue with SMS OTP
            </button>
            <button
              type="button"
              onClick={() => {
                toast.info('Google OAuth requires backend callback setup. Entering preview session.');
                setMoreLoginOpen(false);
                loginSuccess(accounts[0]);
                setActiveProfile(accounts[0]);
                goTo('signed-in');
              }}
              className="w-full px-4 py-3.5 text-left text-sm font-medium hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
            >
              Continue with Google
            </button>
          </div>
        </IgActionSheet>
      </IgAuthShell>
    );
  }

  if (step === 'signup-contact') {
    const isMobile = contactMode === 'mobile';
    return (
      <IgAuthShell showBack onBack={goBack} showMenu={false} bottomSlot={alreadyHaveAccountLink}>
        <form onSubmit={handleContactNext} className="space-y-4">
          <div className="space-y-2">
            <h1 className="text-[26px] font-bold tracking-tight leading-tight">
              {isMobile ? "What's your mobile number?" : "What's your email address?"}
            </h1>
            <p className="text-[14px] leading-relaxed text-[#4E3B46] dark:text-[#D1CBD0]">
              {isMobile
                ? 'Enter the mobile number where you can be contacted. No one will see this on your '
                : 'Enter the email address where you can be contacted. No one will see this on your '}
              <span className="font-medium text-[#A83D68] dark:text-[#E59AAA]">{BRAND.name}</span>{' '}
              profile.
            </p>
          </div>

          <IgInput
            id="contact-input"
            label={isMobile ? 'Mobile number' : 'Email address'}
            type={isMobile ? 'tel' : 'email'}
            inputMode={isMobile ? 'tel' : 'email'}
            value={contactValue}
            onChange={(e) => {
              setContactValue(e.target.value);
              if (contactError) setContactError('');
            }}
            error={contactError}
            autoFocus
          />

          <p className="text-[12px] leading-relaxed text-[#6E5664] dark:text-[#A69AA2]">
            {isMobile
              ? 'You may receive WhatsApp and SMS notifications from us. '
              : 'You may receive confirmation emails and security alerts from us. '}
            <button
              type="button"
              onClick={() => setInfoTopic('notifications')}
              className="font-medium text-[#A83D68] dark:text-[#E59AAA] hover:underline cursor-pointer"
            >
              Learn more
            </button>
          </p>

          <div className="space-y-2.5 pt-1">
            <button type="submit" disabled={loading} className={primaryBtn}>
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Next
            </button>
            <button
              type="button"
              onClick={() => {
                setContactMode(isMobile ? 'email' : 'mobile');
                setContactValue('');
                setContactError('');
              }}
              className={secondaryBtn}
            >
              {isMobile ? 'Sign up with email address' : 'Sign up with mobile number'}
            </button>
          </div>
        </form>

        <AuthInfoSheet topic={infoTopic} onClose={() => setInfoTopic(null)} />
      </IgAuthShell>
    );
  }

  if (step === 'signup-otp') {
    return (
      <IgAuthShell showBack onBack={goBack} showMenu={false}>
        <form onSubmit={handleOtpNext} className="space-y-5">
          <div className="space-y-2">
            <h1 className="text-[26px] font-bold tracking-tight leading-tight">
              Enter the confirmation code
            </h1>
            <p className="text-[14px] leading-relaxed text-[#4E3B46] dark:text-[#D1CBD0]">
              To confirm your profile, enter the 6-digit code that we sent to{' '}
              <span className="font-medium text-[#171619] dark:text-[#FAF3EC]">
                {contactValue}
              </span>
              .
            </p>
          </div>

          <div className="space-y-2">
            <OtpInput
              value={otp}
              onChange={(val) => {
                setOtp(val);
                if (otpError) setOtpError('');
              }}
              disabled={loading}
              hasError={Boolean(otpError)}
            />
            {otpError ? (
              <p className="text-[13px] text-rose-600 dark:text-[#F07178] px-1">{otpError}</p>
            ) : (
              <p className="text-[12px] text-[#6E5664] dark:text-[#9E97A1] px-1">
                Preview verification code: <span className="font-semibold tabular-nums">{DEMO_OTP_CODE}</span>
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <button type="submit" disabled={loading} className={primaryBtn}>
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Next
            </button>
            <button
              type="button"
              onClick={() => setCodeSheetOpen(true)}
              className={secondaryBtn}
            >
              I didn't receive the code
            </button>
          </div>
        </form>

        {/* Bottom Sheet exactly matching attached screenshot */}
        <IgActionSheet open={codeSheetOpen} onClose={() => setCodeSheetOpen(false)}>
          <div className="rounded-[18px] border border-[#E5D9CF] dark:border-[#3E3C42] overflow-hidden divide-y divide-[#E5D9CF] dark:divide-[#3E3C42]">
            <button
              type="button"
              disabled={resendTimer > 0}
              onClick={handleResendOtp}
              className="w-full px-4 py-4 text-left text-[15px] font-medium hover:bg-black/5 dark:hover:bg-white/5 disabled:opacity-50 cursor-pointer"
            >
              {resendTimer > 0
                ? `Resend confirmation code (${resendTimer}s)`
                : 'Resend confirmation code'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCodeSheetOpen(false);
                setStep('signup-contact');
              }}
              className="w-full px-4 py-4 text-left text-[15px] font-medium hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
            >
              {contactMode === 'email' ? 'Change email address' : 'Change mobile number'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCodeSheetOpen(false);
                setContactMode(contactMode === 'email' ? 'mobile' : 'email');
                setContactValue('');
                setStep('signup-contact');
              }}
              className="w-full px-4 py-4 text-left text-[15px] font-medium hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
            >
              {contactMode === 'email'
                ? 'Confirm with mobile number'
                : 'Confirm with email address'}
            </button>
          </div>
        </IgActionSheet>
      </IgAuthShell>
    );
  }

  if (step === 'signup-password') {
    return (
      <IgAuthShell showBack onBack={goBack} showMenu={false} bottomSlot={alreadyHaveAccountLink}>
        <form onSubmit={handlePasswordNext} className="space-y-4">
          <div className="space-y-2">
            <h1 className="text-[26px] font-bold tracking-tight leading-tight">
              Create a password
            </h1>
            <p className="text-[14px] leading-relaxed text-[#4E3B46] dark:text-[#D1CBD0]">
              Create a password with at least 6 letters or numbers. It should be something others
              can't guess.
            </p>
          </div>

          <IgInput
            id="signup-pw"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (passwordError) setPasswordError('');
            }}
            error={passwordError}
            autoFocus
          />

          {password && (
            <div className="flex items-center gap-2 px-1">
              <div className="flex-1 grid grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((s) => (
                  <div
                    key={s}
                    className={`h-1 rounded-full ${
                      s <= pwStrength.score ? pwStrength.color : 'bg-[#E5D9CF] dark:bg-[#3A3640]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-medium text-[#6E5664] dark:text-[#A69AA2]">
                {pwStrength.label}
              </span>
            </div>
          )}

          <label className="flex items-center gap-2.5 text-xs text-[#6E5664] dark:text-[#B4ACB2] px-1 cursor-pointer">
            <input
              type="checkbox"
              checked={saveLoginInfo}
              onChange={(e) => setSaveLoginInfo(e.target.checked)}
              className="rounded accent-[#A83D68]"
            />
            Save login info on this device for quicker sign-in
          </label>

          <button type="submit" className={primaryBtn}>
            Next
          </button>
        </form>
      </IgAuthShell>
    );
  }

  if (step === 'signup-dob') {
    return (
      <IgAuthShell showBack onBack={goBack} showMenu={false} bottomSlot={alreadyHaveAccountLink}>
        <div className="space-y-4">
          <div className="space-y-2">
            <h1 className="text-[26px] font-bold tracking-tight leading-tight">
              What's your date of birth?
            </h1>
            <p className="text-[14px] leading-relaxed text-[#4E3B46] dark:text-[#D1CBD0]">
              Use your own date of birth, even if this account is for a business, a pet or
              something else. No one will see this unless you choose to share it.{' '}
              <button
                type="button"
                onClick={() => setInfoTopic('dob')}
                className="font-medium text-[#A83D68] dark:text-[#E59AAA] hover:underline cursor-pointer text-left"
              >
                Why do I need to provide my date of birth?
              </button>
            </p>
          </div>

          <DobField
            dob={dob}
            onChange={(nextDob) => {
              setDob(nextDob);
              setDobError('');
            }}
            error={dobError}
          />

          <button type="button" onClick={handleDobNext} className={primaryBtn}>
            Next
          </button>
        </div>

        <AuthInfoSheet topic={infoTopic} onClose={() => setInfoTopic(null)} />
      </IgAuthShell>
    );
  }

  if (step === 'signup-name') {
    return (
      <IgAuthShell showBack onBack={goBack} showMenu={false} bottomSlot={alreadyHaveAccountLink}>
        <form onSubmit={handleNameNext} className="space-y-4">
          <div className="space-y-2">
            <h1 className="text-[26px] font-bold tracking-tight leading-tight">
              What's your name?
            </h1>
            <p className="text-[14px] leading-relaxed text-[#4E3B46] dark:text-[#D1CBD0]">
              Add your name so friends can find you on {BRAND.name}.
            </p>
          </div>

          <IgInput
            id="signup-fullname"
            label="Full name"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (nameError) setNameError('');
            }}
            error={nameError}
            autoFocus
          />

          <button type="submit" className={primaryBtn}>
            Next
          </button>
        </form>
      </IgAuthShell>
    );
  }

  if (step === 'signup-username') {
    return (
      <IgAuthShell showBack onBack={goBack} showMenu={false} bottomSlot={alreadyHaveAccountLink}>
        <form onSubmit={handleUsernameNext} className="space-y-4">
          <div className="space-y-2">
            <h1 className="text-[26px] font-bold tracking-tight leading-tight">
              Create a username
            </h1>
            <p className="text-[14px] leading-relaxed text-[#4E3B46] dark:text-[#D1CBD0]">
              Add a username or use our suggestion. You can change this at any time.
            </p>
          </div>

          <IgInput
            id="signup-username"
            label="Username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              if (usernameError) setUsernameError('');
            }}
            status={usernameStatus}
            error={usernameError}
            autoFocus
          />

          <button type="submit" className={primaryBtn}>
            Next
          </button>
        </form>
      </IgAuthShell>
    );
  }

  if (step === 'signup-terms') {
    return (
      <IgAuthShell showBack onBack={goBack} showMenu={false} bottomSlot={alreadyHaveAccountLink}>
        <div className="space-y-4">
          <h1 className="text-[26px] font-bold tracking-tight leading-tight">
            Agree to {BRAND.name}'s terms and policies
          </h1>

          <p className="text-[14px] leading-relaxed text-[#4E3B46] dark:text-[#D1CBD0]">
            People who use our service may have uploaded your contact information to {BRAND.name}.{' '}
            <button
              type="button"
              onClick={() => setInfoTopic('contacts')}
              className="font-medium text-[#A83D68] dark:text-[#E59AAA] hover:underline cursor-pointer"
            >
              Learn more
            </button>
          </p>

          <p className="text-[14px] leading-relaxed text-[#4E3B46] dark:text-[#D1CBD0]">
            By tapping <strong className="font-semibold">I agree</strong>, you agree to create an
            account and to {BRAND.name}'s{' '}
            <button
              type="button"
              onClick={() => setInfoTopic('terms')}
              className="font-medium text-[#A83D68] dark:text-[#E59AAA] hover:underline cursor-pointer"
            >
              Terms
            </button>
            ,{' '}
            <button
              type="button"
              onClick={() => setInfoTopic('privacy')}
              className="font-medium text-[#A83D68] dark:text-[#E59AAA] hover:underline cursor-pointer"
            >
              Privacy Policy
            </button>{' '}
            and{' '}
            <button
              type="button"
              onClick={() => setInfoTopic('cookies')}
              className="font-medium text-[#A83D68] dark:text-[#E59AAA] hover:underline cursor-pointer"
            >
              Cookies Policy
            </button>
            .
          </p>

          <p className="text-[14px] leading-relaxed text-[#4E3B46] dark:text-[#D1CBD0]">
            The{' '}
            <button
              type="button"
              onClick={() => setInfoTopic('privacy')}
              className="font-medium text-[#A83D68] dark:text-[#E59AAA] hover:underline cursor-pointer"
            >
              Privacy Policy
            </button>{' '}
            describes the ways in which we can use the information that we collect when you create
            a profile. For example, we use this information to provide, personalise and improve our
            products.
          </p>

          <div className="pt-2">
            <button type="button" onClick={() => goTo('signup-permissions')} className={primaryBtn}>
              I agree
            </button>
          </div>
        </div>

        <AuthInfoSheet topic={infoTopic} onClose={() => setInfoTopic(null)} />
      </IgAuthShell>
    );
  }

  if (step === 'signup-permissions') {
    return (
      <IgAuthShell
        showBack
        onBack={goBack}
        showMenu={false}
        bottomSlot={
          <div className="space-y-3">
            <p className="text-[12px] text-center leading-relaxed text-[#6E5664] dark:text-[#B4ACB2]">
              Next, allow access or skip these steps. You can change these settings anytime.
            </p>
            <button type="button" onClick={handleFinishSignup} className={primaryBtn}>
              Next
            </button>
          </div>
        }
      >
        <div className="space-y-6 pt-6">
          <h1 className="text-[26px] font-bold tracking-tight leading-tight">
            Allow {BRAND.name} to access your device?
          </h1>

          <div className="space-y-5">
            <button
              type="button"
              onClick={() => setAllowNotifications((v) => !v)}
              className="w-full flex items-start gap-4 text-left cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full bg-[#EDE3DA] dark:bg-[#2A282E] flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[15px] font-semibold">Notifications</span>
                  <span
                    className={`w-10 h-6 rounded-full p-0.5 transition-colors flex ${
                      allowNotifications ? 'bg-[#A83D68] justify-end' : 'bg-[#CFC2B8] dark:bg-[#49464D] justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-[#6E5664] dark:text-[#B4ACB2]">
                  Turning on notifications helps you keep up with your friends. You can also turn on
                  notifications for messages only.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setAllowContacts((v) => !v)}
              className="w-full flex items-start gap-4 text-left cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full bg-[#EDE3DA] dark:bg-[#2A282E] flex items-center justify-center shrink-0">
                <BookUser className="w-5 h-5" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[15px] font-semibold">Contacts</span>
                  <span
                    className={`w-10 h-6 rounded-full p-0.5 transition-colors flex ${
                      allowContacts ? 'bg-[#A83D68] justify-end' : 'bg-[#CFC2B8] dark:bg-[#49464D] justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-[#6E5664] dark:text-[#B4ACB2]">
                  Contacts on this device will be periodically synced to help recommend more
                  relevant people and things.{' '}
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      setInfoTopic('contacts');
                    }}
                    className="font-medium text-[#A83D68] dark:text-[#E59AAA] hover:underline"
                  >
                    Learn more
                  </span>
                </p>
              </div>
            </button>
          </div>
        </div>

        <AuthInfoSheet topic={infoTopic} onClose={() => setInfoTopic(null)} />
      </IgAuthShell>
    );
  }

  if (step === 'forgot') {
    return (
      <IgAuthShell showBack onBack={goBack} showMenu={false}>
        <form onSubmit={handleForgotNext} className="space-y-4">
          <div className="space-y-2">
            <h1 className="text-[26px] font-bold tracking-tight leading-tight">
              {forgotStage === 'find'
                ? 'Find your account'
                : forgotStage === 'code'
                ? 'Enter confirmation code'
                : 'Create a new password'}
            </h1>
            <p className="text-[14px] leading-relaxed text-[#4E3B46] dark:text-[#D1CBD0]">
              {forgotStage === 'find'
                ? 'Enter your username, email address or mobile number.'
                : forgotStage === 'code'
                ? `Enter the 6-digit code sent to ${forgotTarget}.`
                : 'Choose a strong password for your account.'}
            </p>
          </div>

          {forgotStage === 'find' && (
            <IgInput
              id="forgot-target"
              label="Username, email address or mobile number"
              value={forgotTarget}
              onChange={(e) => setForgotTarget(e.target.value)}
              error={forgotError}
              autoFocus
            />
          )}

          {forgotStage === 'code' && (
            <div className="space-y-2">
              <OtpInput value={forgotCode} onChange={setForgotCode} hasError={Boolean(forgotError)} />
              <p className="text-[12px] text-[#6E5664] dark:text-[#9E97A1]">
                {forgotError || `Preview code: ${DEMO_OTP_CODE}`}
              </p>
            </div>
          )}

          {forgotStage === 'reset' && (
            <IgInput
              id="forgot-newpw"
              label="New password"
              type="password"
              value={forgotNewPassword}
              onChange={(e) => setForgotNewPassword(e.target.value)}
              error={forgotError}
              autoFocus
            />
          )}

          <button type="submit" disabled={loading} className={primaryBtn}>
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Continue
          </button>
        </form>
      </IgAuthShell>
    );
  }

  // Confirmation screen shown after signing in or completing signup
  return (
    <IgAuthShell showBack={false} showMenu showBrandFooter>
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-4">
        <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-[24px] font-bold tracking-tight">
            You're signed in
          </h1>
          <p className="text-sm text-[#6E5664] dark:text-[#B4ACB2]">
            Welcome to {BRAND.name},{' '}
            <span className="font-semibold text-[#171619] dark:text-[#FAF3EC]">
              @{activeProfile?.username || accounts[0]?.username}
            </span>
          </p>
        </div>

        <div className="w-full rounded-[18px] bg-white dark:bg-[#242327] border border-[#E5D9CF] dark:border-[#343238] p-4 flex items-center gap-3.5 text-left">
          <Avatar user={activeProfile || accounts[0]} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold truncate">
              {activeProfile?.fullName || accounts[0]?.fullName}
            </div>
            <div className="text-xs text-[#6E5664] dark:text-[#B4ACB2] truncate">
              @{activeProfile?.username || accounts[0]?.username}
              {activeProfile?.age ? ` · Age ${activeProfile.age}` : ''}
            </div>
            <div className="text-[11px] text-[#8A7480] truncate mt-0.5">
              {activeProfile?.email || activeProfile?.phone || 'Saved preview profile'}
            </div>
          </div>
        </div>

        <div className="w-full space-y-2.5 pt-2">
          <div className="rounded-[14px] border border-[#E5D9CF] dark:border-[#343238] bg-[#FAF3EC]/60 dark:bg-[#242327] px-4 py-3 text-xs text-left text-[#4E3B46] dark:text-[#CFC6CB] space-y-1">
            <div className="font-semibold text-[#171619] dark:text-[#FAF3EC]">
              Ready for Phase 2 · Sidebar Navigation
            </div>
            <p>
              Tap below to open the Instagram-style sidebar shell with Search drawer, Notifications
              drawer, Create popover, More menu, and theme switcher.
            </p>
          </div>
          <Link
            to="/feed"
            className={primaryBtn}
          >
            Open VERVE Sidebar
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              setHistory([]);
              setStep('accounts');
            }}
            className={secondaryBtn}
          >
            <LogOut className="w-4 h-4" />
            Back to authentication
          </button>
        </div>

        <p className="text-[11px] text-[#8A7480] dark:text-[#9E97A1] max-w-xs">
          Frontend preview mode: authentication, OTP, DOB verification, and passkeys connect to your backend API.
        </p>
      </div>
    </IgAuthShell>
  );
}
