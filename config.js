/**
 * =============================================================
 *  CONFIG — the only file you should need to edit.
 * =============================================================
 *  Replace the placeholder text, dates, and image paths below
 *  with your own. Drop photos into /assets/images and point the
 *  `src` fields at them. Drop one instrumental track into
 *  /assets/music and update MUSIC.src.
 *
 *  Nothing in /css or /js (other than this file) needs to change
 *  for basic personalization.
 * =============================================================
 */

const SITE_CONFIG = {

  // ---- People -------------------------------------------------
  her: {
    name: "Her Name", // used in a couple of gentle, non-repetitive places
  },
  me: {
    name: "Your Name",
  },

  // ---- Contact --------------------------------------------------
  // Country code + number, no spaces, no plus sign, e.g. "14155552671"
  whatsappNumber: "10000000000",
  whatsappMessage: "Hi. I read everything.",

  // ---- Palette (already matches the brief; edit only if you want
  // a different accent) -----------------------------------------
  colors: {
    background: "#050505",
    card: "rgba(255,255,255,0.05)",
    textPrimary: "#FFFFFF",
    textSecondary: "#B8B8B8",
    accent: "#D4AF37",
  },

  // ---- Audio ------------------------------------------------------
  music: {
    src: "assets/music/theme.mp3", // add your own file
    title: "Our Song",
    artist: "",
  },

  // ---- Scene 1: Hero ---------------------------------------------
  heroLines: [
    "Every story leaves a mark.",
    "Ours certainly did.",
    "This isn't about changing the past.",
    "It's about sharing what's been on my heart.",
  ],

  // ---- Scene 3: Timeline -------------------------------------------
  timeline: [
    {
      icon: "spark",
      label: "We met",
      date: "Month, Year",
      text: "A short, true line about how it started.",
    },
    {
      icon: "bloom",
      label: "First date",
      date: "Month, Year",
      text: "What made that day stand out.",
    },
    {
      icon: "laugh",
      label: "Favorite memory",
      date: "Month, Year",
      text: "The one you both still laugh about.",
    },
    {
      icon: "sunrise",
      label: "A beautiful moment",
      date: "Month, Year",
      text: "Something quiet and good, worth remembering on its own terms.",
    },
    {
      icon: "fade",
      label: "Goodbye",
      date: "Month, Year",
      text: "Acknowledged simply, without rewriting it.",
    },
    {
      icon: "seedling",
      label: "Six months later",
      date: "Today",
      text: "Where things stand now.",
    },
  ],

  // ---- Scene 4: Memory gallery --------------------------------------
  // Add or remove entries freely — the gallery renders however many
  // items are here. Replace `src` with real photos.
  gallery: [
    {
      src: "assets/images/memory-1.jpg",
      date: "Month, Year",
      caption: "A short caption.",
      memory: "One or two sentences of texture — a detail only the two of you would recognize.",
    },
    {
      src: "assets/images/memory-2.jpg",
      date: "Month, Year",
      caption: "A short caption.",
      memory: "One or two sentences of texture.",
    },
    {
      src: "assets/images/memory-3.jpg",
      date: "Month, Year",
      caption: "A short caption.",
      memory: "One or two sentences of texture.",
    },
  ],

  // ---- Scene 5: The letter -------------------------------------------
  // Typed out on screen. Keep paragraphs short — they read better typed.
  // This placeholder follows the brief's tone guidance: acknowledges
  // without assigning blame, expresses gratitude, names growth, and
  // invites rather than asks for forgiveness.
  letter: [
    "I've thought about how to say this for a while, so I'll keep it simple.",
    "The last six months gave me a lot of time to sit with things as they actually were, not just how I wanted to remember them.",
    "I don't think either of us handled everything perfectly, and I'm not writing this to relitigate any of it.",
    "Mostly I've just been grateful. For the good years, and for what they taught me about how I want to show up — for anyone, including you.",
    "I'm not asking for anything back. I just didn't want too much time to pass without saying this honestly, in my own voice.",
    "If you'd ever be open to talking — no expectations attached — I'd like that.",
  ],

  // ---- Scene 6: Reflection cards -------------------------------------
  reflections: [
    { title: "Patience", text: "Learning that not everything needs to be resolved immediately." },
    { title: "Communication", text: "Saying the real thing earlier, instead of the easy thing." },
    { title: "Growth", text: "Becoming someone steadier than I was before." },
    { title: "Listening", text: "Actually hearing what's said, not just waiting to respond." },
    { title: "Small moments", text: "Noticing the ordinary parts of a day that quietly mattered." },
  ],

  // ---- Scene 8: Constellation ------------------------------------------
  // Short initials or a date rendered as connected stars, e.g. "A & J"
  constellationLabel: "A & J",

  // ---- Scene 11: Final scene --------------------------------------------
  finalMessage: "Every ending gives us the chance to choose what comes next.",
  finalPrompt: "Would you like to have a conversation?",
  finalThanks: [
    "Thank you for reading all the way here.",
    "Whether your answer is yes or no, I'm grateful for everything we shared.",
  ],
};
