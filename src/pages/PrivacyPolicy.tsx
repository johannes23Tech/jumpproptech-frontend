import { PageHeader } from '../components/ui';

export default function PrivacyPolicy() {
  return (
    <div className="max-w-2xl mx-auto p-6">
      <PageHeader
        eyebrow="Privacy"
        title="Privacy Policy"
        description="Your privacy is important to us."
      />

      <main className="prose max-w-none text-lg text-charcoal leading-relaxed">
        <h1 className="text-2xl font-display font-bold text-charcoal mb-6">Privacy Policy</h1>

        <p className="mb-6">
          Welcome to Jump PropTech. We are committed to protecting and respecting
          your privacy. This policy explains how we collect, use, disclose, and
          safeguard your information when you use our service.
        </p>

        <h2 className="text-xl font-display font-semibold text-charcoal mt-8">Information We Collect</h2>
        <ul className="list-disc list-inside mb-6 space-y-2">
          <li>
            <strong>Personal Data:</strong> When you register an account, we collect
            your name, email address, and phone number for property management
            purposes.
          </li>
          <li>
            <strong>Property Information:</strong> Details about properties you
            manage or rent, including addresses, unit numbers, and rental terms.
          </li>
          <li>
            <strong>Usage Data:</strong> Information about how you access and use
            our service, including date/time stamps, device identifiers, and
            usage patterns.
          </li>
        </ul>

        <h2 className="text-xl font-display font-semibold text-charcoal mt-8">How We Use Your Information</h2>
        <p className="mb-6">
          We use the information we collect for: providing and maintaining our
          property management service, communicating with you about your
          accounts and properties, improving our service, and sending
          administrative notices.
        </p>

        <h2 className="text-xl font-display font-semibold text-charcoal mt-8">Data Protection</h2>
        <ul className="list-disc list-inside mb-6 space-y-2">
          <li>
            We retain your data for as long as necessary to provide our services
            or as required by law.
          </li>
          <li>
            We implement appropriate technical and organizational security
            measures to protect your data.
          </li>
          <li>
            We do not sell your personal information to third parties.
          </li>
        </ul>

        <h2 className="text-xl font-display font-semibold text-charcoal mt-8">Your Rights</h2>
        <ul className="list-disc list-inside mb-6 space-y-2">
          <li>
            You have the right to access, correct, or delete your personal
            information.
          </li>
          <li>
            You may withdraw your consent at any time where we are relying on
            consent to process your data.
          </li>
          <li>
            You have the right to data portability.
          </li>
        </ul>

        <h2 className="text-xl font-display font-semibold text-charcoal mt-8">Cookies</h2>
        <p className="mb-6">
          We use cookies to enhance your browsing experience and analyze how
          our service is used. You can disable cookies through your browser
          settings, but this may affect the functionality of our service.
        </p>

        <h2 className="text-xl font-display font-semibold text-charcoal mt-8">Changes to This Policy</h2>
        <p className="mb-6">
          We may update our Privacy Policy from time to time. We will notify you
          of any changes by posting the new Privacy Policy on this page. We
          encourage you to review this policy periodically for any changes.
        </p>

        <p className="mt-8">
          If you have any questions about this Privacy Policy, contact us at:
        </p>
        <p className="mt-2">
          <a href="mailto:support@jumpproptech.com">support@jumpproptech.com</a>
        </p>
      </main>
    </div>
  );
}