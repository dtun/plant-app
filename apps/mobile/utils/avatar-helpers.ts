export function getInitials(name: string): string {
  let trimmed = name.trim();
  if (trimmed.length === 0) {
    return "";
  }

  let words = trimmed.split(/\s+/);
  return words.map((word) => word[0].toUpperCase()).join("");
}

let PASTEL_COLORS = [
  "#FFB3BA",
  "#FFDFBA",
  "#FFFFBA",
  "#BAFFC9",
  "#BAE1FF",
  "#D4BAFF",
  "#FFBAF2",
  "#BAF2FF",
  "#FFD4BA",
  "#C9FFBA",
];

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    let char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getAvatarColor(name: string): string {
  let trimmed = name.trim().toLowerCase();
  if (trimmed.length === 0) {
    return PASTEL_COLORS[0];
  }
  let index = hashString(trimmed) % PASTEL_COLORS.length;
  return PASTEL_COLORS[index];
}
