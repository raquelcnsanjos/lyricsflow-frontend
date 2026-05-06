"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useCallback } from "react";
import {
  Box,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Divider,
  IconButton,
  Tooltip,
  Chip,
} from "@mui/material";
import {
  MusicNote,
  MenuBook,
  Home,
  Logout,
  EmojiEvents,
  Style,
} from "@mui/icons-material";
import Link from "next/link";

const drawerWidth = 260;

const navItems = [
  { label: "Início", icon: <Home />, href: "/" },
  { label: "Músicas", icon: <MusicNote />, href: "/musicas" },
  { label: "Vocabulário", icon: <MenuBook />, href: "/vocabulario" },
  { label: "Flashcards", icon: <Style />, href: "/flashcards" },
  { label: "Ranking", icon: <EmojiEvents />, href: "/ranking" },
];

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

export default function LayoutClient({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user] = useState(readUser);

  const isAuthPage = pathname === "/login" || pathname === "/cadastro";

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  }, [router]);

  if (isAuthPage) return <>{children}</>;

  return (
    <Box
      sx={{
        display: "flex",
        bgcolor: "background.default",
        minHeight: "100vh",
      }}
    >
      <CssBaseline />

      {/* APP BAR */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: "rgba(18, 18, 18, 0.85)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #1DB954, #1ed760)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <MusicNote sx={{ fontSize: 20, color: "#fff" }} />
            </Box>
            <Typography variant="h6" fontWeight={700} letterSpacing={-0.5}>
              LyricsFlow
            </Typography>
          </Box>

          {user && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Chip
                icon={<EmojiEvents sx={{ fontSize: 16 }} />}
                label={`${user.totalPoints ?? 0} pts`}
                size="small"
                sx={{
                  bgcolor: "rgba(29,185,84,0.15)",
                  color: "#1DB954",
                  fontWeight: 600,
                  "& .MuiChip-icon": { color: "#1DB954" },
                }}
              />
              <Tooltip title="Sair">
                <IconButton
                  onClick={handleLogout}
                  size="small"
                  sx={{ color: "text.secondary" }}
                >
                  <Logout fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* SIDEBAR */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            bgcolor: "#000",
            borderRight: "1px solid rgba(255,255,255,0.06)",
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        <Toolbar />

        {/* User info */}
        {user && (
          <Box sx={{ px: 2.5, py: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Avatar
                src={user.avatar}
                alt={user.username}
                sx={{
                  width: 44,
                  height: 44,
                  border: "2px solid #1DB954",
                }}
              />
              <Box>
                <Typography variant="subtitle2" fontWeight={600}>
                  {user.username}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {levelLabels[user.level] || "Beginner"}
                </Typography>
              </Box>
            </Box>
          </Box>
        )}

        <Divider sx={{ borderColor: "rgba(255,255,255,0.06)" }} />

        {/* Nav links */}
        <List sx={{ px: 1.5, py: 1, flex: 1 }}>
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <ListItemButton
                key={item.href}
                component={Link}
                href={item.href}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  px: 2,
                  bgcolor: active ? "rgba(29,185,84,0.12)" : "transparent",
                  color: active ? "#1DB954" : "text.secondary",
                  "&:hover": {
                    bgcolor: active
                      ? "rgba(29,185,84,0.18)"
                      : "rgba(255,255,255,0.05)",
                  },
                  transition: "all 0.15s ease",
                }}
              >
                <ListItemIcon
                  sx={{
                    color: "inherit",
                    minWidth: 40,
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontWeight: active ? 600 : 400,
                    fontSize: "0.9rem",
                  }}
                />
              </ListItemButton>
            );
          })}
        </List>

        {/* Bottom branding */}
        <Box sx={{ p: 2, textAlign: "center" }}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ opacity: 0.4 }}
          >
            LyricsFlow © 2026
          </Typography>
        </Box>
      </Drawer>

      {/* MAIN CONTENT */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 4 },
          ml: `${drawerWidth}px`,
          minHeight: "100vh",
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
