import { useState, type CSSProperties } from "react";
import { Link } from "react-router";

import trainerAvatarFrames from "./trainerAvatarFrames.json";

import "./trainerAvatar.css";

function getFrameStyle(spriteId: string): CSSProperties | undefined {
  if (!Object.hasOwn(trainerAvatarFrames, spriteId)) return;

  const [imageWidth, left, top, size] = trainerAvatarFrames[spriteId as keyof typeof trainerAvatarFrames];
  return {
    inlineSize: `${imageWidth / size * 100}%`,
    left: `${-left / size * 100}%`,
    top: `${-top / size * 100}%`,
  };
}

export default function TrainerAvatar({ pictureUrl, username, className }: {
  pictureUrl: string | null;
  username: string;
  className?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const spriteId = pictureUrl?.match(/^\/trainer-sprites\/([\w-]+)\.png$/)?.[1];
  const image = spriteId ? `${import.meta.env.BASE_URL}trainer-sprites/${spriteId}.png` : pictureUrl;
  const frameStyle = spriteId ? getFrameStyle(spriteId) : undefined;

  return (
    <Link
      className={className ? `trainer-avatar ${className}` : "trainer-avatar"}
      to="/trainer"
      aria-label={`Trainer Card for ${username}`}
      title={username}
    >
      <span className="trainer-avatar__artwork">
        {image && !imageFailed ? (
          <img
            className={frameStyle ? "trainer-avatar__image trainer-avatar__image--framed" : "trainer-avatar__image"}
            src={image}
            alt=""
            style={frameStyle}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <svg
            aria-hidden="true"
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21a8 8 0 0 1 16 0" />
          </svg>
        )}
      </span>
    </Link>
  );
}
