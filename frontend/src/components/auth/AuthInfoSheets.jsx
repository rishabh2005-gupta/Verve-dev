import { IgActionSheet } from './IgActionSheet';
import { BRAND } from '../../config/brand';

const CONTENT = {
  dob: {
    title: 'Why do I need to provide my date of birth?',
    body: `Providing your date of birth helps ${BRAND.name} keep our community safe and tailor age-appropriate features and settings. Your birthday will not be visible on your public profile unless you choose to share it.`,
  },
  notifications: {
    title: 'About SMS & email notifications',
    body: 'We may send one-time verification codes and important account security alerts to your mobile number or email address. Message rates depend on your carrier. In this frontend preview, use code 123456.',
  },
  contacts: {
    title: 'About contact syncing',
    body: 'If you allow contact access, phone numbers and emails from your address book are matched securely to suggest people you may know. You can turn this off anytime in Settings.',
  },
  terms: {
    title: 'Terms of Use',
    body: `By creating a ${BRAND.name} account, you agree to share authentic content, respect other members, and keep your login credentials secure. This frontend build stores preview data locally in your browser.`,
  },
  privacy: {
    title: 'Privacy Policy',
    body: `${BRAND.name} respects your privacy. Information collected during signup—such as your email, phone number, and date of birth—is used to protect your account and personalise your experience. Real backend encryption will be connected prior to launch.`,
  },
  cookies: {
    title: 'Cookies & Local Storage Policy',
    body: 'Essential storage remembers your theme preference, saved login profiles, and demo verification state on this device.',
  },
};

export function AuthInfoSheet({ topic, onClose }) {
  const entry = topic ? CONTENT[topic] : null;

  return (
    <IgActionSheet open={Boolean(entry)} onClose={onClose} title={entry?.title}>
      <div className="px-1 space-y-4">
        <p className="text-sm leading-relaxed text-[#4E3B46] dark:text-[#CFC6CB]">
          {entry?.body}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="w-full h-11 rounded-full bg-[#A83D68] hover:bg-[#8E3156] text-[#FAF3EC] text-sm font-semibold cursor-pointer"
        >
          Got it
        </button>
      </div>
    </IgActionSheet>
  );
}
