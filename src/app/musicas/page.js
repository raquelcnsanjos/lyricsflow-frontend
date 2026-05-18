"use client";

import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Grid,
  Paper,
  Chip,
  ToggleButtonGroup,
  ToggleButton,
  Avatar,
  CircularProgress,
} from "@mui/material";
import { Search, MusicNote, PlayArrow } from "@mui/icons-material";
import Link from "next/link";
import { searchSongs } from "../lib/api";

const GOAL_LABELS = { TRAVEL: "Viagem", STUDY: "Estudo", LEISURE: "Lazer" };
const GOAL_COLORS = { TRAVEL: "#64B5F6", STUDY: "#FFB74D", LEISURE: "#1DB954" };

export default function MusicasPage() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [goalFilter, setGoalFilter] = useState("all");

  useEffect(() => {
    if (search.trim() === "") {
      setLoading(true);
      searchSongs("").then((data) => {
        setSongs(Array.isArray(data) ? data : []);
        setLoading(false);
      });
    } else {
      setLoading(true);
      searchSongs(search).then((data) => {
        setSongs(Array.isArray(data) ? data : []);
        setLoading(false);
      });
    }
  }, [search]);

  const filtered = songs.filter((s) => {
    const matchesGoal = goalFilter === "all" || s.goal === goalFilter;
    return matchesGoal;
  });

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          🎵 Músicas
        </Typography>
        <Typography color="text.secondary">
          Escolha uma música e pratique seu inglês com atividades interativas
        </Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
          mb: 4,
          alignItems: "center",
        }}
      >
        <TextField
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por título, artista ou tema…"
          size="small"
          sx={{
            flex: 1,
            minWidth: 220,
            "& .MuiOutlinedInput-root": {
              borderRadius: 50,
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: "#1DB954",
              },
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

        <ToggleButtonGroup
          value={goalFilter}
          exclusive
          onChange={(_, v) => v && setGoalFilter(v)}
          size="small"
          sx={{
            "& .MuiToggleButton-root": {
              borderRadius: "50px !important",
              px: 2,
              textTransform: "none",
              fontWeight: 500,
              border: "1px solid rgba(255,255,255,0.1) !important",
              "&.Mui-selected": {
                bgcolor: "rgba(29,185,84,0.15)",
                color: "#1DB954",
                borderColor: "#1DB954 !important",
              },
            },
            gap: 0.5,
          }}
        >
          <ToggleButton value="all">Todos</ToggleButton>
          <ToggleButton value="TRAVEL">Viagem</ToggleButton>
          <ToggleButton value="STUDY">Estudo</ToggleButton>
          <ToggleButton value="LEISURE">Lazer</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress sx={{ color: "#1DB954" }} />
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {filtered.length} música{filtered.length !== 1 ? "s" : ""} encontrada
          {filtered.length !== 1 ? "s" : ""}
        </Typography>
      )}

      {!loading && (
        <Grid container spacing={2.5}>
          {filtered.map((song) => {
            const coverUrl = `https://picsum.photos/seed/song${song.id}/400/400`;
            return (
              <Grid key={song.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <Paper
                  component={Link}
                  href={`/musicas/${song.id}`}
                  sx={{
                    borderRadius: 3,
                    overflow: "hidden",
                    bgcolor: "background.paper",
                    border: "1px solid rgba(255,255,255,0.06)",
                    display: "flex",
                    flexDirection: "column",
                    textDecoration: "none",
                    color: "inherit",
                    transition: "all 0.22s ease",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      borderColor: "rgba(29,185,84,0.3)",
                      boxShadow: "0 12px 40px rgba(0,0,0,0.4)",
                      "& .play-overlay": { opacity: 1 },
                    },
                  }}
                >
                  <Box sx={{ position: "relative" }}>
                    <Avatar
                      src={coverUrl}
                      variant="square"
                      sx={{ width: "100%", height: 180, borderRadius: 0 }}
                    />
                    <Box
                      className="play-overlay"
                      sx={{
                        position: "absolute",
                        inset: 0,
                        bgcolor: "rgba(0,0,0,0.5)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        opacity: 0,
                        transition: "opacity 0.2s",
                      }}
                    >
                      <Box
                        sx={{
                          width: 56,
                          height: 56,
                          borderRadius: "50%",
                          bgcolor: "#1DB954",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <PlayArrow sx={{ fontSize: 32, color: "#fff" }} />
                      </Box>
                    </Box>

                    {song.goal && (
                      <Chip
                        label={GOAL_LABELS[song.goal] ?? song.goal}
                        size="small"
                        sx={{
                          position: "absolute",
                          top: 10,
                          left: 10,
                          bgcolor: `${GOAL_COLORS[song.goal] ?? "#888"}22`,
                          color: GOAL_COLORS[song.goal] ?? "#888",
                          border: `1px solid ${GOAL_COLORS[song.goal] ?? "#888"}55`,
                          fontWeight: 600,
                          backdropFilter: "blur(8px)",
                        }}
                      />
                    )}
                  </Box>

                  <Box
                    sx={{
                      p: 2.5,
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1,
                    }}
                  >
                    <Box>
                      <Typography variant="subtitle1" fontWeight={700} noWrap>
                        {song.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        noWrap
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <MusicNote sx={{ fontSize: 14 }} />
                        {song.artist}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            );
          })}

          {filtered.length === 0 && (
            <Grid size={12}>
              <Box sx={{ textAlign: "center", py: 8, color: "text.secondary" }}>
                <MusicNote sx={{ fontSize: 48, opacity: 0.3, mb: 1 }} />
                <Typography>Nenhuma música encontrada</Typography>
              </Box>
            </Grid>
          )}
        </Grid>
      )}
    </Box>
  );
}
