import { mockService } from './mockService';

// Demo OTP code used in frontend-only mode.
export const DEMO_OTP_CODE = '123456';

// Pure frontend authentication helpers (no backend required yet).
export const authService = {
  async login(payload) {
    return mockService.simulateRequest({
      user: {
        id: 'u-me',
        username: payload.identifier.includes('@')
          ? payload.identifier.split('@')[0]
          : payload.identifier,
        email: payload.identifier.includes('@') ? payload.identifier : 'neha@verve.social',
        fullName: 'Neha Verma',
      },
      token: 'demo-jwt-placeholder',
    });
  },

  async signup(payload) {
    return mockService.simulateRequest({
      user: {
        id: 'u-me',
        username: payload.username,
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
      },
      token: 'demo-jwt-placeholder',
    });
  },

  async sendOtp({ channel, target }) {
    return mockService.simulateRequest(
      {
        sent: true,
        channel,
        target,
        expiresInSeconds: 180,
        note: `Frontend preview mode. Use code ${DEMO_OTP_CODE}.`,
      },
      400
    );
  },

  async verifyOtp({ code }) {
    if (code !== DEMO_OTP_CODE) {
      throw new Error(`Incorrect verification code. Try ${DEMO_OTP_CODE} in preview mode.`);
    }
    return mockService.simulateRequest({ verified: true, token: 'demo-jwt-placeholder' }, 350);
  },

  async requestPasswordReset(identifier) {
    return mockService.simulateRequest({ sent: true, identifier }, 400);
  },

  async resetPassword() {
    return mockService.simulateRequest({ updated: true }, 400);
  },
};
