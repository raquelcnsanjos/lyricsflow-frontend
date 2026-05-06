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
import { LEVEL_LABELS, LEVEL_COLORS } from "../lib/mockData";
import { searchSongs } from "../lib/api";

export default function MusicasPage() {
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");

  useEffect(() => {
    searchSongs("").then((data) => {
      setSongs(data);
      setLoading(false);
    });
  }, []);

  const filtered = songs.filter((s) => {
    const matchesSearch =
      search.trim() === "" ||
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.artist.toLowerCase().includes(search.toLowerCase());
    const matchesLevel = levelFilter === "all" || s.level === levelFilter;
    return matchesSearch && matchesLevel;
  });

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          🎵 Músicas
        </Typography>
        <Typography color="text.secondary">
          Escolha uma música e pratique seu inglês com atividades interativas
        </Typography>
      </Box>

      {/* Search + filter bar */}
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
          value={levelFilter}
          exclusive
          onChange={(_, v) => v && setLevelFilter(v)}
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
          <ToggleButton value="A">Beginner</ToggleButton>
          <ToggleButton value="B1">Intermediate</ToggleButton>
          <ToggleButton value="B2">Advanced</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Results count */}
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

      {/* Song grid */}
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
                  {/* Cover */}
                  <Box sx={{ position: "relative" }}>
                    <Avatar
                      src={coverUrl}
                      variant="square"
                      sx={{ width: "100%", height: 180, borderRadius: 0 }}
                    />
                    {/* Play overlay */}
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

                    {/* Level badge */}
                    <Chip
                      label={LEVEL_LABELS[song.level]}
                      size="small"
                      sx={{
                        position: "absolute",
                        top: 10,
                        left: 10,
                        bgcolor: `${LEVEL_COLORS[song.level]}22`,
                        color: LEVEL_COLORS[song.level],
                        border: `1px solid ${LEVEL_COLORS[song.level]}55`,
                        fontWeight: 600,
                        backdropFilter: "blur(8px)",
                      }}
                    />
                  </Box>

                  {/* Info */}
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
                        {song.artist} · {song.year}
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
