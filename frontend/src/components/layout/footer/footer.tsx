import { useId, useRef, type MouseEvent } from "react";

import { trainerSpriteCredits } from "../../../utils/trainerSpriteCredits";
import DialogCloseButton from "../../common/dialogCloseButton";
import ThemeButton from "../../common/themeButton";

import "./footer.css";

const repositoryUrl = "https://github.com/NaXeMate/Trainer-Forge";
const diagramsUrl = `${import.meta.env.BASE_URL}diagrams`;
const spriteArtists = [...new Set(Object.values(trainerSpriteCredits))]
  .sort((first, second) => first.localeCompare(second, "en"))
  .join(", ");

type FooterTopic = {
  title: string;
  description: string;
  resources?: { label: string; href: string; openInNewTab?: boolean }[];
};

const footerTopics: FooterTopic[] = [
  {
    title: "Content Warning",
    description: "TrainerForge is a non-commercial fan project. Pokémon names, descriptions, and non-original media belong to The Pokémon Company International and its affiliates.",
  },
  {
    title: "Contact and Contributions",
    description: "The project's README explains how to support TrainerForge and when external contributions are planned to open. Here are some related links:",
    resources: [
      {
        label: "GitHub repository",
        href: `${repositoryUrl}#how-to-contribute-to-trainerforge`,
      },
      {
        label: "Entity-Relationship Diagram",
        href: `${diagramsUrl}/e-r/index.html`,
        openInNewTab: true,
      },
      {
        label: "Class Diagram",
        href: `${diagramsUrl}/classes/index.html`,
        openInNewTab: true,
      },
      {
        label: "Activity Diagram",
        href: `${diagramsUrl}/flux/index.html`,
        openInNewTab: true,
      },
      {
        label: "Use-Case Diagram",
        href: `${diagramsUrl}/use-casses/index.html`,
        openInNewTab: true,
      },
    ],
  },
  {
    title: "Terms and Conditions",
    description: "TrainerForge is a non-commercial fan project. Its source code is published under the Server Side Public License (SSPL) v1. Pokémon names, descriptions, and media belong to their respective rights holders.",
    resources: [
      {
        label: "Read the source code license",
        href: `${repositoryUrl}/blob/main/LICENSE`,
      },
    ],
  },
  {
    title: "Credits",
    description: `The Trainer Card uses sprites from Pokémon Showdown. The artists credited for the sprites in our selection include ${spriteArtists}. Our theme transition was inspired by Rudrodip’s Theme Toggle Effect.`,
    resources: [
      {
        label: "Artist credits by trainer sprite",
        href: `${import.meta.env.BASE_URL}trainer-sprites/CREDITS.md`,
      },
      {
        label: "Pokémon Showdown trainer sprite gallery",
        href: "https://play.pokemonshowdown.com/sprites/trainers/?filter=credited&view=sprites",
      },
      {
        label: "Theme Toggle Effect by Rudrodip",
        href: "https://github.com/rudrodip/theme-toggle-effect",
      },
    ],
  },
];

function FooterTopicLink({ title, description, resources }: FooterTopic) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openDialog(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.focus({ preventScroll: true });
    dialogRef.current?.showModal();
  }

  return (
    <li>
      <button
        type="button"
        className="site-footer__link"
        aria-haspopup="dialog"
        onClick={openDialog}
      >
        {title}
      </button>
      <dialog
        ref={dialogRef}
        className="site-footer__dialog"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        {...{ closedby: "any" }}
      >
        <form className="site-footer__dialog-close" method="dialog">
          <DialogCloseButton type="submit" />
        </form>
        <h1 id={titleId}>{title}</h1>
        <p id={descriptionId}>{description}</p>
        {resources && (
          <ul className="site-footer__resources">
            {resources.map(({ label, href, openInNewTab }) => (
              <li key={href}>
                <a
                  href={href}
                  target={openInNewTab ? "_blank" : undefined}
                  rel={openInNewTab ? "noopener" : undefined}
                >
                  {label}{openInNewTab && " (opens in a new tab)"}
                </a>
              </li>
            ))}
          </ul>
        )}
      </dialog>
    </li>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__content">
        <div className="site-footer__main">
          <section className="site-footer__about">
            <h2 className="site-footer__title">About</h2>
            <p className="site-footer__copy">
              TrainerForge is a companion for Pokémon games. Look up species, stats, and abilities in the Pokédex, build teams for the game you’re playing, and explore how different lineups might fare in the Battle Simulator. Your Trainer Card keeps track of your favorite Pokémon, favorite game, and achievements.
            </p>
          </section>

          <section>
            <h2 className="site-footer__title">Miscellaneous</h2>
            <ul className="site-footer__links" role="list">
              {footerTopics.map(topic => <FooterTopicLink key={topic.title} {...topic} />)}
            </ul>
          </section>
        </div>

        <div className="site-footer__bottom">
          <p className="site-footer__copyright">
            <span>©2026 TrainerForge</span>
            <span>v1.0.0</span>
          </p>

          <ThemeButton />
        </div>
      </div>
    </footer>
  );
}

export default Footer;
