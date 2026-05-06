// API client (/api → localhost:8080)

const BASE = "/api";

async function get(path) {
  try {
    const res = await fetch(`${BASE}${path}`);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function post(path, body) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) return { ok: false, status: res.status };
    const data = await res.json();
    return { ok: true, data };
  } catch {
    return { ok: false, status: 0 };
  }
}

/**
 * POST /auth/login
 * @returns {{ ok, data: { userId, username, token } } | { ok: false }}
 */
export async function loginUser(username, password) {
  return post("/auth/login", { username, password });
}

/**
 * GET /auth/user/{userId}
 * @returns {UserResponse | null}
 * UserResponse: { id, username, email, avatar, goal, level, levelDefinedByTest, createdAt }
 */
export async function getUser(userId) {
  return get(`/auth/user/${userId}`);
}

/**
 * GET /songs/search?title=
 * @returns {SongResponse[]}
 * SongResponse: { id, title, artist, album, year, youtubeId, goal, level }
 */
export async function searchSongs(title = "") {
  const result = await get(`/songs/search?title=${encodeURIComponent(title)}`);
  return result ?? [];
}

/**
 * GET /songs/{songId}
 * @returns {SongResponse | null}
 */
export async function getSong(songId) {
  return get(`/songs/${songId}`);
}

/**
 * GET /lyrics/song/{songId}
 * @returns {LyricsLineResponse[]}
 * LyricsLineResponse: { id, songId, lineNum, english, englishMask, portuguese }
 */
export async function getSongLyrics(songId) {
  const result = await get(`/lyrics/song/${songId}`);
  return result ?? [];
}

/**
 * GET /dashboard/user/{userId}/progress
 * @returns {UserProgressResponse | null}
 * UserProgressResponse: { id, userId, tasksCompleted, wordsLearned, flashCardsProgress, updatedAt }
 */
export async function getUserProgress(userId) {
  return get(`/dashboard/user/${userId}/progress`);
}

/**
 * GET /tasks/user/{userId}
 * @returns {TaskResponse[]}
 */
export async function getUserTasks(userId) {
  const result = await get(`/tasks/user/${userId}`);
  return result ?? [];
}

/**
 * GET /flashcards/user/{userId}/vocabulary
 * @returns {FlashcardResponse[]}
 */
export async function getUserVocabulary(userId) {
  const result = await get(`/flashcards/user/${userId}/vocabulary`);
  return result ?? [];
}

/**
 * GET /flashcards/user/{userId}/due-reviews
 * @returns {FlashcardResponse[]}
 */
export async function getDueReviews(userId) {
  const result = await get(`/flashcards/user/${userId}/due-reviews`);
  return result ?? [];
}

/**
 * POST /flashcards/user/{userId}/word?word=...
 * @returns {FlashcardResponse | null}
 */
export async function addWord(userId, word) {
  try {
    const res = await fetch(
      `${BASE}/flashcards/user/${userId}/word?word=${encodeURIComponent(word)}`,
      {
        method: "POST",
      },
    );
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

/**
 * PUT /flashcards/{flashcardId}/review?isCorrect=true/false
 * @returns {FlashcardResponse | null}
 */
export async function reviewFlashcard(flashcardId, isCorrect) {
  try {
    const res = await fetch(
      `${BASE}/flashcards/${flashcardId}/review?isCorrect=${isCorrect}`,
      {
        method: "PUT",
      },
    );
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

/**
 * normaliza LyricsLineResponse[] pra o formato usado pelos construtores:
 * { lineIndex, original, translation }
 */
export function normalizeLyrics(backendLines) {
  return [...backendLines]
    .sort((a, b) => (a.lineNum ?? 0) - (b.lineNum ?? 0))
    .map((line) => ({
      lineIndex: line.lineNum ?? line.id,
      original: line.english ?? "",
      translation: line.portuguese ?? "",
    }));
}

export function enrichSong(song, lyrics = []) {
  return {
    ...song,
    coverUrl: `https://picsum.photos/seed/song${song.id}/400/400`,
    activityTypes: ["fill_blank", "multiple_choice", "translate"],
    lyrics: normalizeLyrics(lyrics),
    durationSec: null,
    genre: null,
    tags: [],
  };
}
