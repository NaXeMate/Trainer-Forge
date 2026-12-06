import hiddenAchievementIcon from "../assets/images/achievements/achievement-hidden.png";

const achievementIcons = import.meta.glob<string>("../assets/images/achievements/*.png", {
  eager: true, import: "default", query: "?url",
});

export { hiddenAchievementIcon };

export function getAchievementIcon(name: string) {
  const fileName = name.normalize("NFD")
    .toLowerCase()
    .replace(/[\p{M}'’´]/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return achievementIcons[`../assets/images/achievements/${fileName}.png`] ?? hiddenAchievementIcon;
}
