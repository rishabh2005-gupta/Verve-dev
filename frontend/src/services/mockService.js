// Simulated async API service layer.
// Replace these methods with apiClient calls from src/config/api.js
// once your backend endpoints are ready.

const delay = (ms = 280) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockService = {
  async simulateRequest(result, ms = 320, shouldFail = false, errorMsg = 'Request failed') {
    await delay(ms);
    if (shouldFail) {
      throw new Error(errorMsg);
    }
    return result;
  },

  async checkUsernameAvailability(username, existingUsers = []) {
    await delay(250);
    const clean = username.trim().toLowerCase();
    if (clean.length < 3) return { available: false, reason: 'Too short' };
    const reserved = ['admin', 'verve', 'support', 'root'];
    if (reserved.includes(clean)) return { available: false, reason: 'Username is reserved' };
    const taken = existingUsers.some((u) => u.username.toLowerCase() === clean);
    return taken
      ? { available: false, reason: 'Already taken' }
      : { available: true, reason: 'Available' };
  },

  async uploadMediaFile(file) {
    // Backend integration note: replace with signed Cloudinary upload.
    await delay(350);
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('No file selected'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve({ url: reader.result, name: file.name, type: file.type });
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.readAsDataURL(file);
    });
  },
};
