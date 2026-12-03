import { useEffect, useState } from "react";

/** Announce results after a pause in typing while the visible count updates immediately. */
export default function SearchResultStatus({ message }: { message: string }) {
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setAnnouncement(message), 300);
    return () => window.clearTimeout(timer);
  }, [message]);

  return <span className="visually-hidden" role="status">{message === announcement ? announcement : ""}</span>;
}
