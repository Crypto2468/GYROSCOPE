/**
 * PRIVACY NOTICE (/privacy) — TEMPLATE TEXT. Have it reviewed and completed
 * with the business's legal details before launch.
 */
import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Privacy notice", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <LegalPage label="Legal" title="Privacy notice" updated="17 December 2026">
      <h2>Who we are</h2>
      <p>Performance Elite ([company name and number]) is the controller of the personal data described here. Contact us at {site.contact.email}.</p>
      <h2>What we collect</h2>
      <ul>
        <li>Consultation requests: your name, email, optional phone number, goal and message.</li>
        <li>Newsletter sign-ups: your email address.</li>
        <li>Basic, anonymous article view counts. We do not use advertising or tracking cookies.</li>
      </ul>
      <h2>Why we use it</h2>
      <p>To respond to your request and arrange a consultation (steps taken at your request before a contract), and to send the newsletter you asked for (consent). You can unsubscribe at any time.</p>
      <h2>How long we keep it</h2>
      <p>Enquiries that don’t become clients are deleted after 12 months. Newsletter data is kept until you unsubscribe.</p>
      <h2>Your rights</h2>
      <p>You can ask to access, correct or delete your data, or object to how we use it, by emailing us. You can also complain to the Information Commissioner’s Office (ico.org.uk).</p>
    </LegalPage>
  );
}
