import { useId, type ReactNode, type Ref } from "react";

import "./teamPicker.css";

type TeamChoice = { key: string; name: string };

type TeamPickerProps<Choice extends TeamChoice> = {
  dialogRef: Ref<HTMLDialogElement>;
  title: ReactNode;
  groups: { title: string; choices: Choice[] }[];
  currentKey?: string;
  oppositeKey?: string;
  canSwap: (choice: Choice) => boolean;
  onChoose: (choice: Choice) => void;
  onCancel: () => void;
};

export default function TeamPicker<Choice extends TeamChoice>({
  dialogRef,
  title,
  groups,
  currentKey,
  oppositeKey,
  canSwap,
  onChoose,
  onCancel,
}: TeamPickerProps<Choice>) {
  const titleId = useId();

  return (
    <dialog
      ref={dialogRef}
      className="team-picker"
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault();
        onCancel();
      }}
    >
      <h2 id={titleId} tabIndex={-1}>{title}</h2>

      {groups.map(({ title, choices }) => {
        if (choices.length === 0) return null;

        return (
          <section key={title} className="team-picker__group">
            <h3>{title}</h3>
            <ul>
              {choices.map(choice => {
                const current = choice.key === currentKey;
                const opposite = choice.key === oppositeKey;
                const swappable = canSwap(choice);
                const swapLabel = currentKey === undefined ? "Move to this side" : "Swap sides";

                return (
                  <li key={choice.key}>
                    <button type="button" disabled={current || !swappable} onClick={() => onChoose(choice)}>
                      <strong>{choice.name}</strong>
                      {current && <span>Currently selected</span>}
                      {opposite && <span>{swappable ? swapLabel : "Cannot swap the current teams"}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <form method="dialog" onSubmit={event => {
        event.preventDefault();
        onCancel();
      }}>
        <button className="team-picker__cancel" type="submit">Cancel</button>
      </form>
    </dialog>
  );
}
