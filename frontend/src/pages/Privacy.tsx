// Privacy Policy (/privacy) — public page. Required by Google Play for apps with accounts.
// Plain language on purpose. The contact email is in lib/contact.ts.
import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import { CONTACT_EMAIL } from "../lib/contact";

const LAST_UPDATED = "December 22, 2026";

export default function Privacy() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-[calc(2rem+var(--safe-top))] pb-[calc(4rem+var(--safe-bottom))] sm:px-6">
      <Logo />

      <h1 className="mt-10 text-3xl font-bold">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted">Last updated: {LAST_UPDATED}</p>

      {/* "prose-like" spacing for the text below */}
      <div className="mt-8 space-y-8 leading-relaxed text-muted [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-text [&_li]:ml-5 [&_li]:list-disc">
        <section>
          <h2>The short version</h2>
          <p>
            Solo Rise only keeps what it needs to plan your day and track your progress. We don't sell your data, we don't show ads, and
            you can delete your account and everything in it at any time.
          </p>
        </section>

        <section>
          <h2>What we store</h2>
          <ul>
            <li>Your <b className="text-text">email address</b> — to log in and to send password reset emails.</li>
            <li>Your <b className="text-text">password</b> — only as a secure one-way hash. Nobody can read it, including us.</li>
            <li>Your <b className="text-text">profile</b> — name, username, avatar, level and XP.</li>
            <li>Your planner tasks, schedules, points, streak history, focus time and the notes you save “for later”.</li>
            <li>Your <b className="text-text">quests and history</b> — which quests you completed and when, to calculate XP, stats, streaks and badges.</li>
            <li>Your <b className="text-text">timezone</b> — sent by your device so quests reset at your midnight. It isn't stored.</li>
            <li>
              <b className="text-text">Trying as a guest</b> (“Try it now”) keeps the same planner data without an email. If
              you don’t save your progress, the guest account and all its data are deleted automatically after 30 days.
            </li>
          </ul>
        </section>

        <section>
          <h2>Cookies and storage</h2>
          <p>
            The website uses one login cookie (it keeps you logged in, nothing else). The Android app keeps a login token
            on your phone. Your browser also remembers small things like whether you've seen today's recap. No tracking or
            advertising cookies.
          </p>
        </section>

        <section>
          <h2>Who handles the data</h2>
          <p>
            Your data is stored with our hosting providers: Neon (database), Render (server) and Vercel (website). Password
            reset emails are sent through Resend. They only process data to run Solo Rise for us. Fonts are loaded from Google
            Fonts, so Google receives your device’s IP address when a page loads. All data travels over an encrypted (HTTPS)
            connection.
          </p>
        </section>

        <section>
          <h2>Delete your account</h2>
          <p>
            Open <b className="text-text">Profile</b> → <b className="text-text">Delete my account</b>. This permanently deletes
            your account, profile, plans, quests, history and badges right away.{" "}
            <Link to="/delete-account" className="font-semibold text-primary hover:underline">
              See the steps
            </Link>
            . You can also email us to ask for deletion.
          </p>
        </section>

        <section>
          <h2>Children</h2>
          <p>Solo Rise is not meant for children under 13.</p>
        </section>

        <section>
          <h2>Contact</h2>
          <p>
            Questions or deletion requests:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-primary hover:underline">
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
      </div>

      <Link to="/" className="mt-12 inline-block text-sm font-semibold text-primary hover:underline">
        ← Back to Solo Rise
      </Link>
    </div>
  );
}
