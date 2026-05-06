// Constantes de nivel - correspondem ao enum LanguageLevel do backend (A, B1, B2)
export const LEVEL_LABELS = {
  A: "Beginner",
  B1: "Intermediate",
  B2: "Advanced",
};
export const LEVEL_COLORS = { A: "#1DB954", B1: "#FFB74D", B2: "#BB86FC" };

/** Preencha os espacos: esconde 1 palavra de conteudo por linha */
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

/** Multipla escolha: dado o verso em PT, escolhe o verso correto em EN */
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

/**
 * Retorna as atividades disponiveis para uma musica.
 * Recebe o objeto de musica.
 */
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
