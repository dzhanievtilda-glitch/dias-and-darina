const mainTrack = new URL("../assets/con-te-partiro.mp3", import.meta.url).href;
const alternateTrack = new URL("../assets/ty-v-moikh-mysliakh.mp3", import.meta.url).href;

export function getMusicFile(variant) {
  return variant === "alternate" ? alternateTrack : mainTrack;
}
