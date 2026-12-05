import type { MouseEventHandler } from "react";

import "./dialogCloseButton.css";

type DialogCloseButtonProps = {
  type?: "button" | "submit";
  onClick?: MouseEventHandler<HTMLButtonElement>;
};

export default function DialogCloseButton({ type = "button", onClick }: DialogCloseButtonProps) {
  return (
    <button type={type} className="dialog-close-button" aria-label="Close dialog" onClick={onClick}>
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <path d="m4 4 8 8M12 4l-8 8" />
      </svg>
    </button>
  );
}
