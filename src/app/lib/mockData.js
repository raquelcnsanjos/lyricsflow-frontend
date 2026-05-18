export const LEVEL_LABELS = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};
export const LEVEL_COLORS = {
  BEGINNER: "#1DB954",
  INTERMEDIATE: "#FFB74D",
  ADVANCED: "#BB86FC",
};

function buildFillBlankQuestion(line) {
  const words = line.original.split(" ");
  const candidates = words
    .map((w, i) => ({ w: w.replace(/[^a-zA-Z']/g, ""), i }))
    .filter(({ w }) => w.length > 3);
  const pick = candidates[Math.floor(Math.random() * candidates.length)] ?? {
    w: words[words.length - 1].replace(/[^a-zA-Z']/g, ""),
    i: words.length - 1,
  };
  const prompt = words.map((w, i) => (i === pick.i ? "___" : w)).join(" ");
  return {
    id: line.lineIndex,
    type: "fill_blank",
    prompt,
    translation: line.translation,
    answer: pick.w,
  };
}

function buildMultipleChoiceQuestion(line, allLines) {
  const correct = line.original;
  const distractors = allLines
    .filter((l) => l.original !== correct)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  const options = [...distractors.map((l) => l.original), correct].sort(
    () => Math.random() - 0.5,
  );
  return {
    id: line.lineIndex,
    type: "multiple_choice",
    prompt: line.translation,
    options,
    answer: correct,
  };
}

export function getActivitiesForSong(song) {
  const lyrics = song.lyrics ?? [];
  const pool = lyrics.slice(0, 6);
  return [
    {
      type: "fill_blank",
      label: "Preencha os Espacos",
      questions: pool.map(buildFillBlankQuestion),
    },
    {
      type: "multiple_choice",
      label: "Multipla Escolha",
      questions: pool.map((l) => buildMultipleChoiceQuestion(l, lyrics)),
    },
  ];
}
