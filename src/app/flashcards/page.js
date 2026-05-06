"use client";

import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  InputAdornment,
  Chip,
  CircularProgress,
  LinearProgress,
  IconButton,
  Tabs,
  Tab,
  Alert,
} from "@mui/material";
import { Add, Check, Close, Style, Search, Flip } from "@mui/icons-material";
import {
  getUserVocabulary,
  getDueReviews,
  addWord,
  reviewFlashcard,
} from "../lib/api";

function readUser() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem("user") ?? "null");
  } catch {
    return null;
  }
}

// ─ Flip Card
function FlipCard({ card, onCorrect, onWrong }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <Box sx={{ perspective: "1000px", maxWidth: 480, mx: "auto" }}>
      {/* Card flip container */}
      <Box
        sx={{
          position: "relative",
          height: 260,
          transformStyle: "preserve-3d",
          transition: "transform 0.5s ease",
          transform: flipped ? "rotateY(180deg)" : "none",
        }}
      >
        {/* Front */}
        <Paper
          sx={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 4,
            border: "1px solid rgba(255,255,255,0.08)",
            bgcolor: "background.paper",
            cursor: "pointer",
            gap: 2,
          }}
          onClick={() => setFlipped(true)}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ textTransform: "uppercase", letterSpacing: 2 }}
          >
            Palavra
          </Typography>
          <Typography variant="h3" fontWeight={700} sx={{ color: "#1DB954" }}>
            {card.word}
          </Typography>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              color: "text.secondary",
            }}
          >
            <Flip sx={{ fontSize: 16 }} />
            <Typography variant="caption">Clique para revelar</Typography>
          </Box>
        </Paper>

        {/* Back */}
        <Paper
          sx={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 4,
            border: "1px solid rgba(29,185,84,0.3)",
            bgcolor: "background.paper",
            gap: 3,
            p: 3,
          }}
        >
          <Box sx={{ textAlign: "center" }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ textTransform: "uppercase", letterSpacing: 2 }}
            >
              Progresso
            </Typography>
            <Typography
              variant="h4"
              fontWeight={700}
              sx={{ color: "#1DB954", mt: 0.5 }}
            >
              {card.word}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={(card.learningProgress ?? 0) * 100}
              sx={{
                mt: 2,
                height: 6,
                borderRadius: 3,
                bgcolor: "rgba(255,255,255,0.08)",
                "& .MuiLinearProgress-bar": { bgcolor: "#1DB954" },
              }}
            />
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 0.5, display: "block" }}
            >
              {Math.round((card.learningProgress ?? 0) * 100)}% dominado
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<Close />}
              onClick={() => {
                setFlipped(false);
                onWrong(card);
              }}
              sx={{
                borderRadius: 50,
                textTransform: "none",
                borderColor: "#f44336",
                color: "#f44336",
                "&:hover": {
                  bgcolor: "rgba(244,67,54,0.08)",
                  borderColor: "#f44336",
                },
              }}
            >
              Errei
            </Button>
            <Button
              variant="contained"
              startIcon={<Check />}
              onClick={() => {
                setFlipped(false);
                onCorrect(card);
              }}
              sx={{
                borderRadius: 50,
                textTransform: "none",
                bgcolor: "#1DB954",
                "&:hover": { bgcolor: "#1ed760" },
              }}
            >
              Acertei
            </Button>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
}

// ─ Palavra card
function WordCard({ card }) {
  const progress = Math.round((card.learningProgress ?? 0) * 100);
  const color =
    progress >= 80 ? "#1DB954" : progress >= 40 ? "#FFB74D" : "#BB86FC";

  return (
    <Paper
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: "1px solid rgba(255,255,255,0.06)",
        bgcolor: "background.paper",
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <Typography variant="subtitle1" fontWeight={700}>
          {card.word}
        </Typography>
        <Chip
          label={`${progress}%`}
          size="small"
          sx={{
            bgcolor: `${color}18`,
            color,
            fontWeight: 700,
            fontSize: "0.7rem",
          }}
        />
      </Box>
      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{
          height: 4,
          borderRadius: 2,
          bgcolor: "rgba(255,255,255,0.06)",
          "& .MuiLinearProgress-bar": { bgcolor: color, borderRadius: 2 },
        }}
      />
      <Typography variant="caption" color="text.secondary">
        Próxima revisão:{" "}
        {card.nextReviewDate
          ? new Date(card.nextReviewDate).toLocaleDateString("pt-BR")
          : "hoje"}
      </Typography>
    </Paper>
  );
}

// ─ Página principal
export default function FlashcardsPage() {
  const [user] = useState(readUser);
  const [tab, setTab] = useState(0);

  const [vocabulary, setVocabulary] = useState([]);
  const [dueCards, setDueCards] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewDone, setReviewDone] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const [newWord, setNewWord] = useState("");
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState(null);
  const [addSuccess, setAddSuccess] = useState(false);

  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user?.id) {
      setLoadingData(false);
      return;
    }
    Promise.all([getUserVocabulary(user.id), getDueReviews(user.id)]).then(
      ([vocab, due]) => {
        setVocabulary(vocab);
        setDueCards(due);
        setLoadingData(false);
      },
    );
  }, [user]);

  async function handleCorrect(card) {
    await reviewFlashcard(card.id, true);
    advance(true);
  }

  async function handleWrong(card) {
    await reviewFlashcard(card.id, false);
    advance(false);
  }

  function advance(correct) {
    if (correct) setCorrectCount((c) => c + 1);
    if (reviewIndex + 1 >= dueCards.length) {
      setReviewDone(true);
    } else {
      setReviewIndex((i) => i + 1);
    }
  }

  async function handleAddWord(e) {
    e.preventDefault();
    if (!newWord.trim() || !user?.id) return;
    setAddLoading(true);
    setAddError(null);
    setAddSuccess(false);
    const result = await addWord(user.id, newWord.trim());
    if (result) {
      setVocabulary((prev) => [...prev, result]);
      setNewWord("");
      setAddSuccess(true);
      setTimeout(() => setAddSuccess(false), 3000);
    } else {
      setAddError(
        "Não foi possível adicionar a palavra. Verifique se ela já existe.",
      );
    }
    setAddLoading(false);
  }

  function resetReview() {
    setReviewIndex(0);
    setReviewDone(false);
    setCorrectCount(0);
  }

  const filteredVocab = vocabulary.filter((c) =>
    c.word.toLowerCase().includes(search.toLowerCase()),
  );

  if (loadingData)
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
        <CircularProgress sx={{ color: "#1DB954" }} />
      </Box>
    );

  return (
    <Box sx={{ maxWidth: 800, mx: "auto" }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          🗂️ Flashcards
        </Typography>
        <Typography color="text.secondary">Revise seu vocabulário</Typography>
      </Box>

      {/* Stats row */}
      <Box sx={{ display: "flex", gap: 2, mb: 4, flexWrap: "wrap" }}>
        {[
          {
            label: "Total de palavras",
            value: vocabulary.length,
            color: "#1DB954",
          },
          {
            label: "Para revisar hoje",
            value: dueCards.length,
            color: dueCards.length > 0 ? "#FFB74D" : "#1DB954",
          },
        ].map((s) => (
          <Paper
            key={s.label}
            sx={{
              flex: 1,
              minWidth: 140,
              p: 2.5,
              borderRadius: 3,
              border: `1px solid ${s.color}30`,
              bgcolor: `${s.color}08`,
              textAlign: "center",
            }}
          >
            <Typography variant="h4" fontWeight={700} sx={{ color: s.color }}>
              {s.value}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {s.label}
            </Typography>
          </Paper>
        ))}
      </Box>

      {/* Tabs */}
      <Tabs
        value={tab}
        onChange={(_, v) => {
          setTab(v);
          resetReview();
        }}
        sx={{
          mb: 3,
          "& .MuiTab-root": { textTransform: "none", fontWeight: 600 },
          "& .Mui-selected": { color: "#1DB954 !important" },
          "& .MuiTabs-indicator": { bgcolor: "#1DB954" },
        }}
      >
        <Tab
          label={`Revisar${dueCards.length > 0 ? ` (${dueCards.length})` : ""}`}
        />
        <Tab label="Vocabulário" />
        <Tab label="Adicionar palavra" />
      </Tabs>

      {/* ── Tab 0: Revisar ── */}
      {tab === 0 && (
        <Box>
          {dueCards.length === 0 ? (
            <Paper
              sx={{
                p: 5,
                textAlign: "center",
                borderRadius: 4,
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <Typography sx={{ fontSize: 48, mb: 2 }}>🎉</Typography>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
                Tudo em dia!
              </Typography>
              <Typography color="text.secondary">
                Nenhum flashcard para revisar agora.
              </Typography>
            </Paper>
          ) : reviewDone ? (
            <Paper
              sx={{
                p: 5,
                textAlign: "center",
                borderRadius: 4,
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <Typography sx={{ fontSize: 48, mb: 2 }}>
                {correctCount === dueCards.length ? "🏆" : "💪"}
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>
                Sessão concluída!
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 3 }}>
                Você acertou{" "}
                <strong style={{ color: "#1DB954" }}>{correctCount}</strong> de{" "}
                <strong>{dueCards.length}</strong> cartões
              </Typography>
              <Button
                variant="contained"
                onClick={resetReview}
                sx={{
                  borderRadius: 50,
                  textTransform: "none",
                  bgcolor: "#1DB954",
                  "&:hover": { bgcolor: "#1ed760" },
                }}
              >
                Revisar novamente
              </Button>
            </Paper>
          ) : (
            <Box>
              {/* Progress */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {reviewIndex + 1} de {dueCards.length}
                </Typography>
                <Typography variant="body2" sx={{ color: "#1DB954" }}>
                  {correctCount} correto{correctCount !== 1 ? "s" : ""}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={(reviewIndex / dueCards.length) * 100}
                sx={{
                  mb: 3,
                  height: 4,
                  borderRadius: 2,
                  bgcolor: "rgba(255,255,255,0.06)",
                  "& .MuiLinearProgress-bar": { bgcolor: "#1DB954" },
                }}
              />

              <FlipCard
                key={dueCards[reviewIndex].id}
                card={dueCards[reviewIndex]}
                onCorrect={handleCorrect}
                onWrong={handleWrong}
              />
            </Box>
          )}
        </Box>
      )}

      {/* ── Tab 1: Vocabulário ── */}
      {tab === 1 && (
        <Box>
          <TextField
            fullWidth
            size="small"
            placeholder="Buscar palavra…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              mb: 3,
              "& .MuiOutlinedInput-root": {
                borderRadius: 50,
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#1DB954",
                },
              },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: "text.secondary", fontSize: 20 }} />
                  </InputAdornment>
                ),
              },
            }}
          />

          {filteredVocab.length === 0 ? (
            <Typography
              color="text.secondary"
              sx={{ textAlign: "center", py: 6 }}
            >
              {vocabulary.length === 0
                ? "Nenhuma palavra ainda. Adicione sua primeira palavra!"
                : "Nenhuma palavra encontrada."}
            </Typography>
          ) : (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 2,
              }}
            >
              {filteredVocab.map((card) => (
                <WordCard key={card.id} card={card} />
              ))}
            </Box>
          )}
        </Box>
      )}

      {/* ── Tab 2: Adicionar ── */}
      {tab === 2 && (
        <Paper
          sx={{
            p: 4,
            borderRadius: 4,
            border: "1px solid rgba(255,255,255,0.06)",
            maxWidth: 480,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
            <Style sx={{ color: "#1DB954" }} />
            <Typography variant="h6" fontWeight={600}>
              Nova palavra
            </Typography>
          </Box>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Digite uma palavra em inglês para adicionar ao seu vocabulário.
          </Typography>

          <Box
            component="form"
            onSubmit={handleAddWord}
            sx={{ display: "grid", gap: 2 }}
          >
            <TextField
              fullWidth
              label="Palavra em inglês"
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              required
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#1DB954",
                  },
                },
              }}
            />

            {addError && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {addError}
              </Alert>
            )}
            {addSuccess && (
              <Alert
                severity="success"
                sx={{
                  borderRadius: 2,
                  bgcolor: "rgba(29,185,84,0.12)",
                  color: "#1DB954",
                }}
              >
                Palavra adicionada com sucesso!
              </Alert>
            )}

            <Button
              type="submit"
              variant="contained"
              disabled={addLoading || !newWord.trim()}
              startIcon={
                addLoading ? (
                  <CircularProgress size={16} sx={{ color: "#000" }} />
                ) : (
                  <Add />
                )
              }
              sx={{
                borderRadius: 50,
                textTransform: "none",
                fontWeight: 700,
                py: 1.5,
                bgcolor: "#1DB954",
                color: "#000",
                "&:hover": { bgcolor: "#1ed760" },
              }}
            >
              {addLoading ? "Adicionando…" : "Adicionar"}
            </Button>
          </Box>
        </Paper>
      )}
    </Box>
  );
}
