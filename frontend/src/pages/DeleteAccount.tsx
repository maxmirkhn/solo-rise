// How to delete an account (/delete-account): public page.
// Google Play asks for a web link like this for every app where people can create an account.
import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import { CONTACT_EMAIL } from "../lib/contact";

export default function DeleteAccount() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-[calc(2rem+var(--safe-top))] pb-[calc(4rem+var(--safe-bottom))] sm:px-6">
      <Logo />
      <h1 className="mt-10 text-3xl font-bold">Delete your Solo Rise account</h1>
      <p className="mt-3 leading-relaxed text-muted">You can do this yourself, in the app or on this website.</p>

      <div className="mt-8 space-y-8 leading-relaxed text-muted [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-text [&_li]:ml-5">
        <section>
          <h2>Steps</h2>
          <ol className="[&_li]:list-decimal">
            <li>
              <Link to="/login" className="font-semibold text-primary hover:underline">
                Log in
              </Link>{" "}
              to Solo Rise.
            </li>
            <li>Open <b className="text-text">Profile</b>.</li>
            <li>Scroll down and choose <b className="text-text">Delete my account</b>.</li>
            <li>Enter your password and choose <b className="text-text">Delete forever</b>.</li>
          </ol>
        </section>
        <section>
          <h2>What is deleted</h2>
          <p>
            Your account, email address, profile, plans, tasks, focus time, streak, challenges, quests and badges. They
            are removed right away and can’t be brought back. Copies in our database provider’s short-term backups expire on
            their own.
          </p>
        </section>
        <section>
          <h2>Can’t log in?</h2>
          <p>
            Email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-primary hover:underline">
              {CONTACT_EMAIL}
            </a>{" "}
            from the address you signed up with, and we’ll delete the account for you.
          </p>
        </section>
      </div>
      <Link to="/privacy" className="mt-12 inline-block text-sm font-semibold text-primary hover:underline">
        Privacy Policy
      </Link>
    </div>
  );
}
