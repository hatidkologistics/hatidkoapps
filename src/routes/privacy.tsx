import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeading } from "@/components/app-shell";
import { pageMeta } from "@/lib/page-meta";
export const Route = createFileRoute("/privacy")({
  head: () =>
    pageMeta(
      "Privacy Policy",
      "How HATID KO APPS handles account details, private identity documents, payments and support history.",
    ),
  component: Privacy,
});
function Privacy() {
  return (
    <AppShell>
      <div className="legal-copy">
        <PageHeading
          title="Privacy Policy"
          subtitle="Effective November 28, 2026 · Hatid Ko Platform Management"
        />
        <p>
          This policy describes the handling of your information by HATID KO APPS. It is intended to
          support the principles of the Philippine Data Privacy Act (RA 10173); it does not replace
          a legal review of our operations.
        </p>
        <h2>Information we use</h2>
        <p>
          We collect account contact details, delivery addresses, recipient information, transaction
          records, verification status, ratings, and support messages only as needed to operate the
          services you request. Identity documents and selfies are collected only after explicit
          consent. Sensitive ID numbers are masked in the interface.
        </p>
        <h2>Identity verification and privacy</h2>
        <p>
          Verification documents are held in private, access-controlled storage. You can access your
          own records; authorized reviewers access them only for verification, fraud prevention, or
          investigation. Providing documents does not itself prove authenticity. Do not upload
          another person’s documents without authorization.
        </p>
        <h2>Service providers and account access</h2>
        <p>
          Lovable Cloud provides hosting, account authentication, data storage, and private file
          storage. Google or Lovable receives sign-in information when you choose its sign-in
          method. Your browser saves the account session needed to keep you signed in. Google Fonts
          receives a request from your browser to load our fonts. Delivery partners receive the
          addresses and contact information needed for their assigned delivery.
        </p>
        <h2>AI support</h2>
        <p>
          Your ongoing support conversation is saved to your account. Messages sent to the AI
          assistant are processed through Lovable’s AI service and the selected model provider.
          Avoid sending passwords, one-time codes, financial credentials, complete ID numbers, or
          unnecessary sensitive details. Escalated messages are accessible to authorized platform
          management.
        </p>
        <h2>Visitor statistics</h2>
        <p>
          Lovable’s analytics uses no cookies, stores nothing on your device, does not keep IP
          addresses, and does not identify visitors. Lovable collects this data for us.{" "}
          <a className="text-primary underline" href="https://lovable.dev/privacy">
            Lovable’s privacy policy
          </a>{" "}
          explains how it handles it.
        </p>
        <p>
          It records pages visited, where visitors came from, country, browser, operating system,
          device type, time on page, page speed, errors, and clicks on buttons and links. Detailed
          data is kept for 90 days and daily summaries for a year.
        </p>
        <p>
          We record clicks and other actions for every visitor, unless your browser sends a Global
          Privacy Control signal. We count basic visit statistics for every visitor: pages visited,
          time on page, page speed and errors. This uses no cookies and doesn’t identify you.
        </p>
        <h2>Necessary hosting cookie</h2>
        <p>
          Our hosting provider sets one strictly necessary cookie. It makes sure every page you load
          comes from the same version of the site. It holds no information about you and expires
          within 7 days.
        </p>
        <h2>Your choices and deletion</h2>
        <p>
          You can ask to access, correct or delete your account information through your profile or
          account support. Withdrawal of verification consent may limit services requiring
          verification. Account deletion requests are reviewed for outstanding orders, balances,
          disputes and legal retention duties; required financial or fraud records may be retained
          only where justified. A specific retention schedule and privacy contact must be finalized
          by platform management before public operations.
        </p>
      </div>
    </AppShell>
  );
}
