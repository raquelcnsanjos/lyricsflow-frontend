"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  MusicNote,
  Person,
  Lock,
} from "@mui/icons-material";
import Link from "next/link";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered") === "1";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        setError(
          res.status === 401
            ? "Usuário ou senha inválidos"
            : "Erro ao fazer login",
        );
        setLoading(false);
        return;
      }

      // AuthResponse: { userId, username, token }
      const auth = await res.json();

      // Fetch pra persistir level, avatar, goal, etc.
      const userRes = await fetch(`/api/auth/user/${auth.userId}`);
      const user = userRes.ok
        ? await userRes.json()
        : { id: auth.userId, username: auth.username };

      localStorage.setItem("token", auth.token);
      localStorage.setItem("user", JSON.stringify(user));

      router.push("/");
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
          backgroundRepeat: "no-repeat",
          filter: "brightness(0.35) blur(2px)",
          transform: "scale(1.05)",
          zIndex: 0,
        }}
      />

      {/* Gradient */}
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(135deg, rgba(0,0,0,0.7) 0%, rgba(29,185,84,0.15) 50%, rgba(0,0,0,0.8) 100%)",
          zIndex: 1,
        }}
      />

      {/* Login card */}
      <Paper
        elevation={24}
        sx={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          maxWidth: 440,
          mx: 2,
          p: { xs: 3, sm: 5 },
          borderRadius: 4,
          bgcolor: "rgba(18, 18, 18, 0.92)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {/* Logo */}
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #1DB954 0%, #1ed760 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mx: "auto",
              mb: 2,
              boxShadow: "0 8px 32px rgba(29, 185, 84, 0.3)",
            }}
          >
            <MusicNote sx={{ fontSize: 32, color: "#fff" }} />
          </Box>
          <Typography
            variant="h4"
            fontWeight={700}
            sx={{
              background: "linear-gradient(90deg, #1DB954, #1ed760)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              mb: 0.5,
            }}
          >
            LyricsFlow
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Aprenda idiomas através da música 🎵
          </Typography>
        </Box>

        {/* Form */}
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "grid", gap: 2.5 }}
        >
          <TextField
            fullWidth
            label="Usuário ou e-mail"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Person sx={{ color: "text.secondary" }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#1DB954",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#1DB954",
                },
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
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#1DB954",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#1DB954",
                },
              },
            }}
          />

          {registered && (
            <Alert
              severity="success"
              sx={{
                borderRadius: 2,
                bgcolor: "rgba(29,185,84,0.12)",
                color: "#1DB954",
                mb: 1,
              }}
            >
              Conta criada com sucesso! Faça login para continuar.
            </Alert>
          )}

          {error && (
            <Alert
              severity="error"
              variant="filled"
              sx={{
                borderRadius: 2,
                bgcolor: "rgba(211, 47, 47, 0.15)",
                color: "#f44336",
              }}
            >
              {error}
            </Alert>
          )}

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={loading}
            size="large"
            sx={{
              mt: 1,
              py: 1.5,
              borderRadius: 50,
              fontWeight: 700,
              fontSize: "1rem",
              textTransform: "none",
              background: "linear-gradient(90deg, #1DB954, #1ed760)",
              color: "#000",
              boxShadow: "0 4px 20px rgba(29, 185, 84, 0.4)",
              "&:hover": {
                background: "linear-gradient(90deg, #1ed760, #1DB954)",
                boxShadow: "0 6px 28px rgba(29, 185, 84, 0.5)",
                transform: "translateY(-1px)",
              },
              transition: "all 0.2s ease",
            }}
          >
            {loading ? (
              <CircularProgress size={24} sx={{ color: "#000" }} />
            ) : (
              "Entrar"
            )}
          </Button>
        </Box>

        {/* Registro */}
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ textAlign: "center", mt: 3 }}
        >
          Ainda não tem conta?{" "}
          <MuiLink
            component={Link}
            href="/cadastro"
            sx={{
              color: "#1DB954",
              fontWeight: 600,
              textDecoration: "none",
              "&:hover": { textDecoration: "underline" },
            }}
          >
            Criar conta
          </MuiLink>
        </Typography>
      </Paper>
    </Box>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
