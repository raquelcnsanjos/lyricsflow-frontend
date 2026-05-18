"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  Avatar,
  Stack,
  Grid,
  CircularProgress,
} from "@mui/material";
import { ArrowBack, PlayArrow, MusicNote } from "@mui/icons-material";
import Link from "next/link";
import { getActivitiesForSong } from "../../lib/mockData";
import { getSong, enrichSong } from "../../lib/api";

const activityIcons = { fill_blank: "✏️", multiple_choice: "🎯" };
const activityDescriptions = {
  fill_blank: "Complete os versos com a palavra que falta",
  multiple_choice: "Escolha a linha em inglês que corresponde à tradução",
};

export default function SongDetailPage() {
  const { id } = useParams();
  const [song, setSong] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const songData = await getSong(id);
      if (songData) setSong(enrichSong(songData));
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading)
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
        <CircularProgress sx={{ color: "#1DB954" }} />
      </Box>
    );

  if (!song)
    return (
      <Box sx={{ textAlign: "center", py: 10 }}>
        <Typography variant="h5" color="text.secondary">
          Música não encontrada
        </Typography>
        <Button component={Link} href="/musicas" sx={{ mt: 2 }}>
          Voltar para músicas
        </Button>
      </Box>
    );

  const activities = getActivitiesForSong(song);

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto" }}>
      <Button
        component={Link}
        href="/musicas"
        startIcon={<ArrowBack />}
        sx={{ mb: 3, color: "text.secondary", textTransform: "none" }}
      >
        Voltar para músicas
      </Button>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            sx={{
              borderRadius: 4,
              overflow: "hidden",
              bgcolor: "background.paper",
              border: "1px solid rgba(255,255,255,0.06)",
              mb: 3,
            }}
          >
            <Avatar
              src={`https://picsum.photos/seed/song${song.id}/400/400`}
              variant="square"
              sx={{ width: "100%", height: 220, borderRadius: 0 }}
            />
            <Box sx={{ p: 2.5 }}>
              <Typography variant="h5" fontWeight={700}>
                {song.title}
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 2 }}>
                {song.artist}
              </Typography>
              <Stack direction="row" gap={1}>
                {song.goal && (
                  <Chip
                    icon={<MusicNote sx={{ fontSize: 14 }} />}
                    label={song.goal}
                    size="small"
                    sx={{
                      bgcolor: "rgba(255,255,255,0.05)",
                      color: "text.secondary",
                    }}
                  />
                )}
              </Stack>
            </Box>
          </Paper>

          <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
            Atividades disponíveis
          </Typography>
          <Stack spacing={1.5}>
            {activities.map((act) => (
              <Paper
                key={act.type}
                component={Link}
                href={`/musicas/${song.id}/atividade?type=${act.type}`}
                sx={{
                  p: 2,
                  borderRadius: 3,
                  bgcolor: "background.paper",
                  border: "1px solid rgba(255,255,255,0.06)",
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  textDecoration: "none",
                  color: "inherit",
                  transition: "all 0.18s",
                  "&:hover": {
                    borderColor: "rgba(29,185,84,0.3)",
                    bgcolor: "rgba(29,185,84,0.05)",
                    transform: "translateX(4px)",
                  },
                }}
              >
                <Typography sx={{ fontSize: 22 }}>
                  {activityIcons[act.type]}
                </Typography>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" fontWeight={600}>
                    {act.label}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {activityDescriptions[act.type]}
                  </Typography>
                </Box>
                <PlayArrow sx={{ color: "#1DB954" }} />
              </Paper>
            ))}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Paper
            sx={{
              borderRadius: 4,
              bgcolor: "background.paper",
              border: "1px solid rgba(255,255,255,0.06)",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                px: 3,
                py: 2,
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <Typography variant="subtitle1" fontWeight={700}>
                Letra
              </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              {song.lyrics.map((line, i) => (
                <Box
                  key={i}
                  sx={{
                    py: 0.75,
                    px: 1,
                    borderRadius: 1,
                    "&:hover": { bgcolor: "rgba(255,255,255,0.03)" },
                  }}
                >
                  <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
                    {line.original}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
