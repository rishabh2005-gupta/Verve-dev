import { createContext, useContext, useState } from 'react';
import { INITIAL_PASSKEYS, INITIAL_SESSIONS, INITIAL_USERS } from '../services/mockData';
import { readStorage, writeStorage } from '../utils/storage';

const AuthContext = createContext(null);

const defaultUser = INITIAL_USERS[0];

export function AuthProvider({ children }) {
  // Start on the authentication flow by default so visitors see the IG-style login/signup experience first.
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    readStorage('verve_is_auth', false)
  );
  const [activeUserId, setActiveUserId] = useState(() =>
    readStorage('verve_active_user_id', defaultUser.id)
  );
  const [accounts, setAccounts] = useState(() =>
    readStorage('verve_saved_accounts', [
      defaultUser,
      INITIAL_USERS[1], // Secondary switchable creator account
    ])
  );
  const [passkeys, setPasskeys] = useState(() =>
    readStorage('verve_passkeys', INITIAL_PASSKEYS)
  );
  const [sessions, setSessions] = useState(() =>
    readStorage('verve_sessions', INITIAL_SESSIONS)
  );
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(() =>
    readStorage('verve_2fa_enabled', true)
  );
  const [recoveryCodes] = useState([
    'VRV-4920-KLM',
    'VRV-8812-QAZ',
    'VRV-3175-PLM',
    'VRV-6044-WSX',
    'VRV-9231-EDC',
    'VRV-1508-RFV',
  ]);

  const currentAccount =
    accounts.find((account) => account.id === activeUserId) || defaultUser;

  const loginSuccess = (userOverride) => {
    setIsAuthenticated(true);
    writeStorage('verve_is_auth', true);
    if (userOverride?.id) {
      setActiveUserId(userOverride.id);
      writeStorage('verve_active_user_id', userOverride.id);
    }
  };

  const addSavedAccount = (profile) => {
    const exists = accounts.some((a) => a.username === profile.username);
    if (exists) return;
    const next = [profile, ...accounts];
    setAccounts(next);
    writeStorage('verve_saved_accounts', next);
  };

  const logout = () => {
    setIsAuthenticated(false);
    writeStorage('verve_is_auth', false);
  };

  const switchAccount = (accountId) => {
    setActiveUserId(accountId);
    writeStorage('verve_active_user_id', accountId);
    setIsAuthenticated(true);
    writeStorage('verve_is_auth', true);
  };

  const addPasskey = (passkey) => {
    const next = [passkey, ...passkeys];
    setPasskeys(next);
    writeStorage('verve_passkeys', next);
  };

  const removePasskey = (id) => {
    const next = passkeys.filter((pk) => pk.id !== id);
    setPasskeys(next);
    writeStorage('verve_passkeys', next);
  };

  const revokeSession = (id) => {
    const next = sessions.filter((ses) => ses.id !== id);
    setSessions(next);
    writeStorage('verve_sessions', next);
  };

  const toggleTwoFactor = () => {
    const next = !twoFactorEnabled;
    setTwoFactorEnabled(next);
    writeStorage('verve_2fa_enabled', next);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        activeUserId,
        currentAccount,
        accounts,
        passkeys,
        sessions,
        twoFactorEnabled,
        recoveryCodes,
        loginSuccess,
        addSavedAccount,
        logout,
        switchAccount,
        addPasskey,
        removePasskey,
        revokeSession,
        toggleTwoFactor,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthContext');
  return ctx;
}
