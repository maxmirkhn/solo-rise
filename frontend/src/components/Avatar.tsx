// Avatar: the hero's class emoji on a colorful gradient tile.
// Usage: <Avatar id="mage" size="lg" />
import { getAvatar } from "../lib/game";

const sizes = {
  sm: "h-9 w-9 rounded-xl text-lg",
  md: "h-14 w-14 rounded-2xl text-2xl",
  lg: "h-20 w-20 rounded-3xl text-4xl",
  xl: "h-24 w-24 rounded-3xl text-5xl",
};

export default function Avatar({ id, size = "md", className = "" }: { id: string | null | undefined; size?: keyof typeof sizes; className?: string }) {
  const avatar = getAvatar(id);
  return (
    <div
      className={`grid shrink-0 place-items-center bg-linear-to-br ${avatar.gradient} ${sizes[size]} ${className}`}
      role="img"
      aria-label={`${avatar.name} avatar`}
    >
      <span className="drop-shadow-md">{avatar.emoji}</span>
    </div>
  );
}
