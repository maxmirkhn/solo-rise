// "Share my progress": shows today's progress as a picture, ready to post or send.
// The drawing code (lib/shareCard.ts) loads only when this opens.
import { useEffect, useState } from "react";
import { Download, Share2 } from "lucide-react";
import { Capacitor } from "@capacitor/core";
import { label, shift, usePlan } from "../context/Planner";
import type { CardInfo } from "../lib/shareCard";
import { Modal } from "./Modal";

type Card = { blob: Blob; url: string; text: string; share: boolean };

export default function ShareProgress({ variant = "icon" }: { variant?: "icon" | "link" }) {
  const { data } = usePlan();
  const [open, setOpen] = useState(false);
  if (!data) return null;
  return (
    <>
      {variant === "icon" ? (
        <button className="shareButton" onClick={() => setOpen(true)} aria-label="Share my progress" title="Share my progress">
          <Share2 />
          <span>Share</span>
        </button>
      ) : (
        <button className="plainLink" onClick={() => setOpen(true)}>
          Share today’s progress
        </button>
      )}
      {open && <ShareSheet close={() => setOpen(false)} />}
    </>
  );
}

function ShareSheet({ close }: { close: () => void }) {
  const { data } = usePlan();
  const [card, setCard] = useState<Card>();
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!data) return;
    let url = "";
    let alive = true;
    const today = data.week.find((d) => d.date === data.today);
    const info: CardInfo = {
      streak: data.current,
      minutes: Math.floor((today?.ms ?? 0) / 60000),
      done: today?.count ?? 0,
      total: today?.total ?? 0,
      week: Array.from({ length: 7 }, (_, i) => {
        const date = shift(data.today, i - 6);
        const day = data.history.find((h) => h.date === date);
        return { label: label(date, { weekday: "narrow" }), hit: !!day?.active, rest: !!day?.rest };
      }),
    };
    import("../lib/shareCard")
      .then(async (m) => {
        const blob = await m.drawCard(info);
        if (!alive) return;
        url = URL.createObjectURL(blob);
        setCard({ blob, url, text: m.message(info), share: m.canShareImage(blob) });
      })
      .catch(() => alive && setError("Couldn’t create the picture. Please try again."));
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
    // Draw once per opening: the numbers shouldn't jump while the sheet is open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function share() {
    if (!card) return;
    setError("");
    try {
      const m = await import("../lib/shareCard");
      if (await m.shareImage(card.blob, card.text)) close();
    } catch {
      setError("Sharing didn’t work here. Download the picture instead.");
    }
  }
  async function download() {
    if (!card) return;
    const m = await import("../lib/shareCard");
    m.downloadImage(card.blob);
    try {
      await navigator.clipboard.writeText(card.text);
      setNote("Picture downloaded. The message is copied: paste it with your post.");
    } catch {
      setNote("Picture downloaded.");
    }
  }

  return (
    <Modal title="Share my progress" close={close}>
      <div className="stack shareSheet">
        <h2>Share your progress</h2>
        <p className="sub">Post it or send it to a friend. Someone else might start too.</p>
        {card ? (
          <img src={card.url} alt="Your progress today as a picture" />
        ) : (
          !error && <p role="status">Making your picture…</p>
        )}
        {error && <p role="alert">{error}</p>}
        {note && <p role="status">{note}</p>}
        {card && (
          <div className="choices">
            {card.share && (
              <button className="primary" onClick={share}>
                <Share2 />
                Share
              </button>
            )}
            {/* The Android app has no downloads: its share sheet can save the picture */}
            {!Capacitor.isNativePlatform() && (
              <button className={card.share ? "growButton" : "primary"} onClick={download}>
                <Download />
                Download
              </button>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
