// WebAuthn Passkey helper.
// IMPORTANT: Real passkey security REQUIRES a backend server to generate
// cryptographic challenges and verify authenticator signatures.
// This helper detects real browser support and prepares API integration points.

export function isPasskeySupported() {
  return (
    typeof window !== 'undefined' &&
    window.PublicKeyCredential !== undefined &&
    typeof navigator?.credentials?.create === 'function'
  );
}

export async function getPlatformAuthenticatorAvailable() {
  if (!isPasskeySupported()) return false;
  try {
    return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

export async function registerPasskeyPreview(label = 'This device') {
  // Production flow:
  // 1. POST /auth/passkey/register/options -> receive PublicKeyCredentialCreationOptions
  // 2. Call navigator.credentials.create({ publicKey: options })
  // 3. POST /auth/passkey/register/verify -> backend validates & stores public key
  const supported = isPasskeySupported();
  await new Promise((resolve) => setTimeout(resolve, 450));
  return {
    id: `pk-${Date.now()}`,
    name: label,
    createdAt: new Date().toISOString(),
    lastUsed: new Date().toISOString(),
    deviceType: supported ? 'WebAuthn-capable browser (demo record)' : 'Fallback preview record',
    requiresBackendVerification: true,
  };
}
