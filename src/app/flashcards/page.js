"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  CircularProgress,
  Divider,
} from "@mui/material";
import { Check, Close, Flip } from "@mui/icons-material";
import { getNextFlashcard } from "../lib/api";

function readUser() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem("user") ?? "null");
  } catch {
    return null;
  }
}

function FlipCard({ card, onCorrect, onWrong }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <Box sx={{ perspective: "1000px", maxWidth: 520, mx: "auto" }}>
      <Box
        sx={{
          position: "relative",
          height: 340,
          transformStyle: "preserve-3d",
          transition: "transform 0.5s ease",
          transform: flipped ? "rotateY(180deg)" : "none",
        }}
      >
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

        <Paper
          sx={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            borderRadius: 4,
            border: "1px solid rgba(29,185,84,0.3)",
            bgcolor: "background.paper",
            p: 3,
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Typography variant="h6" fontWeight={700} sx={{ color: "#1DB954" }}>
              {card.word}
            </Typography>
            <Divider sx={{ borderColor: "rgba(255,255,255,0.06)" }} />
            <Typography variant="body2" color="text.primary">
              {card.definition}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontStyle: "italic" }}
            >
              &ldquo;{card.exampleSentence}&rdquo;
            </Typography>
            <Typography variant="body2" sx={{ color: "#FFB74D" }}>
              🇧🇷 {card.translation}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
            <Button
              variant="outlined"
              startIcon={<Close />}
              fullWidth
              onClick={() => {
                setFlipped(false);
                onWrong();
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
              fullWidth
              onClick={() => {
                setFlipped(false);
                onCorrect();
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

export default function FlashcardsPage() {
  const [user] = useState(readUser);
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const fetchNext = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const next = await getNextFlashcard(user.id);
    if (next) {
      setCard(next);
    } else {
      setDone(true);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchNext();
  }, [fetchNext]);

  function handleCorrect() {
    setCorrectCount((c) => c + 1);
    setTotalCount((t) => t + 1);
    setCard(null);
    fetchNext();
  }

  function handleWrong() {
    setTotalCount((t) => t + 1);
    setCard(null);
    fetchNext();
  }

  function handleReset() {
    setDone(false);
    setCard(null);
    setCorrectCount(0);
    setTotalCount(0);
    fetchNext();
  }

  return (
    <Box sx={{ maxWidth: 800, mx: "auto" }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          🗂️ Flashcards
        </Typography>
        <Typography color="text.secondary">Revise seu vocabulário</Typography>
      </Box>

      {totalCount > 0 && (
        <Box sx={{ display: "flex", gap: 2, mb: 4, flexWrap: "wrap" }}>
          {[
            { label: "Revisados", value: totalCount, color: "#1DB954" },
            { label: "Acertos", value: correctCount, color: "#FFB74D" },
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
      )}

      {!user?.id ? (
        <Paper
          sx={{
            p: 5,
            textAlign: "center",
            borderRadius: 4,
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <Typography variant="h6">
            Faça login para revisar seus flashcards
          </Typography>
        </Paper>
      ) : loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress sx={{ color: "#1DB954" }} />
        </Box>
      ) : done || !card ? (
        <Paper
          sx={{
            p: 5,
            textAlign: "center",
            borderRadius: 4,
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          {totalCount > 0 ? (
            <>
              <Typography sx={{ fontSize: 48, mb: 2 }}>
                {correctCount === totalCount ? "🏆" : "💪"}
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>
                Sessão concluída!
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 3 }}>
                Você acertou{" "}
                <strong style={{ color: "#1DB954" }}>{correctCount}</strong> de{" "}
                <strong>{totalCount}</strong> cartões
              </Typography>
            </>
          ) : (
            <>
              <Typography sx={{ fontSize: 48, mb: 2 }}>🎉</Typography>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
                Tudo em dia!
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 3 }}>
                Nenhum flashcard para revisar agora.
              </Typography>
            </>
          )}
          <Button
            variant="contained"
            onClick={handleReset}
            sx={{
              borderRadius: 50,
              textTransform: "none",
              bgcolor: "#1DB954",
              "&:hover": { bgcolor: "#1ed760" },
            }}
          >
            Tentar novamente
          </Button>
        </Paper>
      ) : (
        <FlipCard card={card} onCorrect={handleCorrect} onWrong={handleWrong} />
      )}
    </Box>
  );
}
