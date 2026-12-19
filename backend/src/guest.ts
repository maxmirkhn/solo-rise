// Guest mode: "Try it now" without an account.
// A guest is a normal user with a placeholder email that can never receive mail
// (.invalid is reserved for exactly this, RFC 2606) and a password nobody knows.
// "Save my progress" (POST /api/auth/claim) swaps in a real email and password,
// so all tasks, rounds and the streak stay. Unsaved guests are deleted after GUEST_DAYS.
import { randomUUID } from "node:crypto";
import { prisma } from "./db";

export const GUEST_DOMAIN = "@guest.invalid";
export const GUEST_DAYS = 30; // guest login lasts this long, then the account is removed

export const isGuestEmail = (email: string) => email.toLowerCase().endsWith(GUEST_DOMAIN);
export const guestEmail = () => "guest-" + randomUUID() + GUEST_DOMAIN;

// Delete guest accounts older than GUEST_DAYS (+1 day of slack). Their login has expired,
// so nobody can open them any more. onDelete: Cascade removes their planner and other data.
export async function removeOldGuests() {
  const before = new Date(Date.now() - (GUEST_DAYS + 1) * 86_400_000);
  const { count } = await prisma.user.deleteMany({
    where: { email: { endsWith: GUEST_DOMAIN }, createdAt: { lt: before } },
  });
  if (count) console.log(`Removed ${count} old guest account(s)`);
}
