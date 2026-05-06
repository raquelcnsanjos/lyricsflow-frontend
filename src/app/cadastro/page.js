"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  InputAdornment,
  IconButton,
  CircularProgress,
  Link as MuiLink,
  Step,
  Stepper,
  StepLabel,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  MusicNote,
  Person,
  Lock,
  Email,
  School,
  HeadphonesOutlined,
  FlightOutlined,
} from "@mui/icons-material";
import Link from "next/link";

const GOALS = [
  {
    value: "STUDY",
    label: "Estudar",
    description: "Aprender para provas e academia",
    icon: <School sx={{ fontSize: 28 }} />,
  },
  {
    value: "LEISURE",
    label: "Lazer",
    description: "Curtir músicas e séries",
    icon: <HeadphonesOutlined sx={{ fontSize: 28 }} />,
  },
  {
    value: "TRAVEL",
    label: "Viagem",
    description: "Comunicar no exterior",
    icon: <FlightOutlined sx={{ fontSize: 28 }} />,
  },
];

const LEVELS = [
  {
    value: "A",
    label: "Iniciante",
    description: "Estou começando agora",
    color: "#1DB954",
  },
  {
    value: "B1",
    label: "Intermediário",
    description: "Entendo o básico",
    color: "#FFB74D",
  },
  {
    value: "B2",
    label: "Avançado",
    description: "Me viro bem",
    color: "#BB86FC",
  },
];

const fieldSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 2,
    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "#1DB954" },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "#1DB954",
    },
  },
};

export default function CadastroPage() {
  const router = useRouter();

  const [step, setStep] = useState(0);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [goal, setGoal] = useState("STUDY");
  const [level, setLevel] = useState("A");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function handleNext(e) {
    e.preventDefault();
    setError(null);
    setStep(1);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, goal, level }),
      });

      if (!res.ok) {
        let msg = `Erro ao criar conta (HTTP ${res.status})`;
        if (res.status === 409) {
          msg = "Nome de usuário ou e-mail já em uso";
        } else {
          try {
            const body = await res.json();
            msg = body.message ?? body.error ?? msg;
          } catch {
            /* ignore parse error */
          }
        }
        setError(msg);
        setLoading(false);
        return;
      }

      router.push("/login?registered=1");
    } catch {
      setError("Erro de conexão com o servidor");
      setLoading(false);
    }
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          backgroundImage: "url('/images/lyricsflow.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "brightness(0.35) blur(2px)",
          transform: "scale(1.05)",
          zIndex: 0,
        }}
      />
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(29,185,84,0.15) 50%, rgba(0,0,0,0.8) 100%)",
          zIndex: 1,
        }}
      />

      {/* Card */}
      <Paper
        elevation={24}
        sx={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          maxWidth: 480,
          mx: 2,
          my: 4,
          p: { xs: 3, sm: 5 },
          borderRadius: 4,
          bgcolor: "rgba(18,18,18,0.92)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {/* Logo */}
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #1DB954 0%, #1ed760 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mx: "auto",
              mb: 1.5,
              boxShadow: "0 8px 32px rgba(29,185,84,0.3)",
            }}
          >
            <MusicNote sx={{ fontSize: 28, color: "#fff" }} />
          </Box>
          <Typography
            variant="h5"
            fontWeight={700}
            sx={{
              background: "linear-gradient(90deg, #1DB954, #1ed760)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Criar conta
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Comece sua jornada com a música 🎵
          </Typography>
        </Box>

        {/* Stepper */}
        <Stepper
          activeStep={step}
          sx={{
            mb: 4,
            "& .MuiStepLabel-label": {
              color: "text.secondary",
              fontSize: "0.8rem",
            },
            "& .MuiStepLabel-label.Mui-active": { color: "#1DB954" },
            "& .MuiStepLabel-label.Mui-completed": { color: "#1DB954" },
            "& .MuiStepIcon-root": { color: "rgba(255,255,255,0.15)" },
            "& .MuiStepIcon-root.Mui-active": { color: "#1DB954" },
            "& .MuiStepIcon-root.Mui-completed": { color: "#1DB954" },
          }}
        >
          <Step>
            <StepLabel>Dados básicos</StepLabel>
          </Step>
          <Step>
            <StepLabel>Preferências</StepLabel>
          </Step>
        </Stepper>

        {/* ── Step 0: basic info ── */}
        {step === 0 && (
          <Box
            component="form"
            onSubmit={handleNext}
            sx={{ display: "grid", gap: 2.5 }}
          >
            <TextField
              fullWidth
              label="Nome de usuário"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              sx={fieldSx}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              fullWidth
              label="E-mail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              sx={fieldSx}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              fullWidth
              label="Senha"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              inputProps={{ minLength: 6 }}
              sx={fieldSx}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: "text.secondary" }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        size="small"
                        sx={{ color: "text.secondary" }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{
                mt: 1,
                py: 1.5,
                borderRadius: 50,
                fontWeight: 700,
                textTransform: "none",
                fontSize: "1rem",
                background: "linear-gradient(90deg, #1DB954, #1ed760)",
                color: "#000",
                boxShadow: "0 4px 20px rgba(29,185,84,0.4)",
                "&:hover": {
                  background: "linear-gradient(90deg, #1ed760, #1DB954)",
                  transform: "translateY(-1px)",
                },
                transition: "all 0.2s ease",
              }}
            >
              Continuar
            </Button>
          </Box>
        )}

        {/* ── Step 1: preferences ── */}
        {step === 1 && (
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: "grid", gap: 3 }}
          >
            {/* Goal */}
            <Box>
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{ mb: 1.5, color: "text.secondary" }}
              >
                Qual é seu objetivo?
              </Typography>
              <Box sx={{ display: "grid", gap: 1 }}>
                {GOALS.map((g) => (
                  <Box
                    key={g.value}
                    onClick={() => setGoal(g.value)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      p: 1.5,
                      borderRadius: 2,
                      cursor: "pointer",
                      transition: "all 0.15s",
                      border: `1px solid ${goal === g.value ? "#1DB954" : "rgba(255,255,255,0.08)"}`,
                      bgcolor:
                        goal === g.value
                          ? "rgba(29,185,84,0.08)"
                          : "rgba(255,255,255,0.02)",
                      "&:hover": {
                        borderColor: "#1DB954",
                        bgcolor: "rgba(29,185,84,0.06)",
                      },
                    }}
                  >
                    <Box
                      sx={{
                        color: goal === g.value ? "#1DB954" : "text.secondary",
                      }}
                    >
                      {g.icon}
                    </Box>
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {g.label}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {g.description}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>

            {/* Level */}
            <Box>
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{ mb: 1.5, color: "text.secondary" }}
              >
                Qual é seu nível de inglês?
              </Typography>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 1,
                }}
              >
                {LEVELS.map((l) => (
                  <Box
                    key={l.value}
                    onClick={() => setLevel(l.value)}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      cursor: "pointer",
                      textAlign: "center",
                      transition: "all 0.15s",
                      border: `1px solid ${level === l.value ? l.color : "rgba(255,255,255,0.08)"}`,
                      bgcolor:
                        level === l.value
                          ? `${l.color}18`
                          : "rgba(255,255,255,0.02)",
                      "&:hover": {
                        borderColor: l.color,
                        bgcolor: `${l.color}10`,
                      },
                    }}
                  >
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      sx={{
                        color: level === l.value ? l.color : "text.primary",
                      }}
                    >
                      {l.label}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mt: 0.25 }}
                    >
                      {l.description}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>

            {error && (
              <Alert
                severity="error"
                variant="filled"
                sx={{
                  borderRadius: 2,
                  bgcolor: "rgba(211,47,47,0.15)",
                  color: "#f44336",
                }}
              >
                {error}
              </Alert>
            )}

            <Box sx={{ display: "flex", gap: 2 }}>
              <Button
                variant="outlined"
                onClick={() => {
                  setStep(0);
                  setError(null);
                }}
                sx={{
                  flex: 1,
                  py: 1.5,
                  borderRadius: 50,
                  textTransform: "none",
                  borderColor: "rgba(255,255,255,0.15)",
                  color: "text.secondary",
                }}
              >
                Voltar
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={loading}
                sx={{
                  flex: 2,
                  py: 1.5,
                  borderRadius: 50,
                  fontWeight: 700,
                  textTransform: "none",
                  fontSize: "1rem",
                  background: "linear-gradient(90deg, #1DB954, #1ed760)",
                  color: "#000",
                  boxShadow: "0 4px 20px rgba(29,185,84,0.4)",
                  "&:hover": {
                    background: "linear-gradient(90deg, #1ed760, #1DB954)",
                    transform: "translateY(-1px)",
                  },
                  transition: "all 0.2s ease",
                }}
              >
                {loading ? (
                  <CircularProgress size={22} sx={{ color: "#000" }} />
                ) : (
                  "Criar conta"
                )}
              </Button>
            </Box>
          </Box>
        )}

        {/* Link para login */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: "center", mt: 3 }}
        >
          Já tem conta?{" "}
          <MuiLink
            component={Link}
            href="/login"
            sx={{
              color: "#1DB954",
              fontWeight: 600,
              textDecoration: "none",
              "&:hover": { textDecoration: "underline" },
            }}
          >
            Entrar
          </MuiLink>
        </Typography>
      </Paper>
    </Box>
  );
}
