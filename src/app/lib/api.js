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

export async function loginUser(username, password) {
  return post("/auth/login", { username, password });
}

export async function getUser(userId) {
  return get(`/auth/user/${userId}`);
}

export async function searchSongs(title = "") {
  const path =
    title.trim() === ""
      ? "/songs"
      : `/songs/search/title?title=${encodeURIComponent(title)}`;
  const result = await get(path);
  return result ?? [];
}

export async function getSong(songId) {
  return get(`/songs/${songId}`);
}

export async function getSongLyrics(songId) {
  const result = await get(`/lyrics/song/${songId}`);
  return result ?? [];
}

export async function getUserProgress(userId) {
  return get(`/dashboard/user/${userId}/progress`);
}

export async function getUserTasks(userId) {
  const result = await get(`/tasks/user/${userId}`);
  return result ?? [];
}

export async function getUserVocabulary(userId) {
  const result = await get(`/flashcards/user/${userId}/vocabulary`);
  return result ?? [];
}

export async function getDueReviews(userId) {
  const result = await get(`/flashcards/user/${userId}/due-reviews`);
  return result ?? [];
}

export async function getNextFlashcard(userId) {
  return get(`/api/flashcards/review/${userId}/next`);
}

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

export function normalizeLyrics(backendLines) {
  return [...backendLines]
    .sort((a, b) => (a.lineNum ?? 0) - (b.lineNum ?? 0))
    .map((line) => ({
      lineIndex: line.lineNum ?? line.id,
      original: line.english ?? "",
      translation: line.portuguese ?? "",
    }));
}

export function enrichSong(song) {
  const rawLines = (song.lyrics ?? "")
    .split("\n")
    .filter((l) => l.trim() !== "");
  return {
    ...song,
    coverUrl: `https://picsum.photos/seed/song${song.id}/400/400`,
    lyrics: rawLines.map((line, i) => ({
      lineIndex: i,
      original: line,
      translation: "",
    })),
  };
}
