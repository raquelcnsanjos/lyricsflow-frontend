"use client";

import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Avatar,
  Chip,
  LinearProgress,
} from "@mui/material";
import {
  MusicNote,
  MenuBook,
  Style,
  EmojiEvents,
  TrendingUp,
  CalendarMonth,
} from "@mui/icons-material";

import { getUserProgress } from "./lib/api";

const levelLabels = { A: "Beginner", B1: "Intermediate", B2: "Advanced" };

function readUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const quickActions = [
  {
    title: "Explorar Músicas",
    subtitle: "Descubra novas músicas para aprender",
    icon: <MusicNote sx={{ fontSize: 32 }} />,
    color: "#1DB954",
    href: "/musicas",
  },
  {
    title: "Meu Vocabulário",
    subtitle: "Revise palavras aprendidas",
    icon: <MenuBook sx={{ fontSize: 32 }} />,
    color: "#BB86FC",
    href: "/vocabulario",
  },
  {
    title: "Flashcards",
    subtitle: "Revisão espaçada diária",
    icon: <Style sx={{ fontSize: 32 }} />,
    color: "#03DAC5",
    href: "/flashcards",
  },
  {
    title: "Ranking",
    subtitle: "Compare seu progresso",
    icon: <EmojiEvents sx={{ fontSize: 32 }} />,
    color: "#FFB74D",
    href: "/ranking",
  },
];

export default function Home() {
  const [user] = useState(readUser);
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    const userId = user?.id;
    if (!userId) return;
    getUserProgress(userId).then((data) => {
      if (data) setProgress(data);
    });
  }, [user?.id]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
  };

  return (
    <Box>
      {/* Hero greeting */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
          {user && (
            <Avatar
              src={user.avatar}
              alt={user.username}
              sx={{ width: 56, height: 56, border: "2px solid #1DB954" }}
            />
          )}
          <Box>
            <Typography variant="h4" fontWeight={700}>
              {greeting()}, {user?.username ?? "visitante"}! 👋
            </Typography>
            <Typography color="text.secondary">
              Continue seu aprendizado musical — cada letra é uma lição 🎧
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Stats row */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper
            sx={{
              p: 2.5,
              borderRadius: 3,
              bgcolor: "background.paper",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}
            >
              <TrendingUp sx={{ color: "#1DB954" }} />
              <Typography variant="body2" color="text.secondary">
                Nível
              </Typography>
            </Box>
            <Typography variant="h5" fontWeight={700}>
              {levelLabels[user?.level] ?? user?.level ?? "Beginner"}
            </Typography>
            <Box sx={{ mt: 1.5 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  mb: 0.5,
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Progresso
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {progress?.flashCardsProgress != null
                    ? `${Math.round(progress.flashCardsProgress * 100)}%`
                    : "0%"}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={
                  progress?.flashCardsProgress != null
                    ? Math.min(progress.flashCardsProgress * 100, 100)
                    : 0
                }
                sx={{
                  height: 6,
                  borderRadius: 3,
                  bgcolor: "rgba(255,255,255,0.06)",
                  "& .MuiLinearProgress-bar": {
                    borderRadius: 3,
                    background: "linear-gradient(90deg, #1DB954, #1ed760)",
                  },
                }}
              />
            </Box>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper
            sx={{
              p: 2.5,
              borderRadius: 3,
              bgcolor: "background.paper",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}
            >
              <EmojiEvents sx={{ color: "#FFB74D" }} />
              <Typography variant="body2" color="text.secondary">
                Pontuação Total
              </Typography>
            </Box>
            <Typography variant="h5" fontWeight={700}>
              {progress?.wordsLearned?.toLocaleString("pt-BR") ?? "0"}
            </Typography>
            <Chip
              label="palavras aprendidas"
              size="small"
              sx={{
                mt: 1.5,
                bgcolor: "rgba(255,183,77,0.12)",
                color: "#FFB74D",
                fontWeight: 500,
              }}
            />
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper
            sx={{
              p: 2.5,
              borderRadius: 3,
              bgcolor: "background.paper",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <Box
              sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}
            >
              <CalendarMonth sx={{ color: "#03DAC5" }} />
              <Typography variant="body2" color="text.secondary">
                Revisão do Dia
              </Typography>
            </Box>
            <Typography variant="h5" fontWeight={700}>
              Flashcards
            </Typography>
            <Chip
              label="Praticar agora"
              size="small"
              sx={{
                mt: 1.5,
                bgcolor: "rgba(3,218,197,0.12)",
                color: "#03DAC5",
                fontWeight: 500,
                cursor: "pointer",
              }}
            />
          </Paper>
        </Grid>
      </Grid>

      {/* Quick actions */}
      <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>
        Acesso Rápido
      </Typography>
      <Grid container spacing={2}>
        {quickActions.map((action) => (
          <Grid key={action.title} size={{ xs: 12, sm: 6, md: 3 }}>
            <Paper
              component="a"
              href={action.href}
              sx={{
                p: 3,
                borderRadius: 3,
                bgcolor: "background.paper",
                border: "1px solid rgba(255,255,255,0.06)",
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
                textDecoration: "none",
                color: "inherit",
                cursor: "pointer",
                transition: "all 0.2s ease",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: `0 8px 30px ${action.color}22`,
                  borderColor: `${action.color}44`,
                },
              }}
            >
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: 2.5,
                  bgcolor: `${action.color}18`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: action.color,
                }}
              >
                {action.icon}
              </Box>
              <Box>
                <Typography variant="subtitle1" fontWeight={600}>
                  {action.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {action.subtitle}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
