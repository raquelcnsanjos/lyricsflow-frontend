"use client";

import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import {
  Box,
  Typography,
  Paper,
  Button,
  LinearProgress,
  Chip,
  TextField,
  Alert,
  Fade,
  CircularProgress,
} from "@mui/material";
import {
  ArrowBack,
  ArrowForward,
  Check,
  Close,
  EmojiEvents,
  Replay,
} from "@mui/icons-material";
import Link from "next/link";
import { getActivitiesForSong } from "../../../lib/mockData";
import { getSong, getSongLyrics, enrichSong } from "../../../lib/api";

// Normaliza string para comparação (remove pontuação, lowercase, trim)
function normalize(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-záéíóúàâêôãõçüñ'\s]/gi, "")
    .replace(/\s+/g, " ");
}

// Retorna pontuação para a resposta do usuário (0–10 pts)
function scoreAnswer(type, question, userAnswer) {
  if (type === "fill_blank")
    return normalize(userAnswer) === normalize(question.answer) ? 10 : 0;
  if (type === "multiple_choice")
    return userAnswer === question.answer ? 10 : 0;
  return 0;
}

//─ Componente: Preencha os Espaços
function FillBlankQuestion({ question, onAnswer, revealed }) {
  const [val, setVal] = useState("");
  const correct = revealed
    ? scoreAnswer("fill_blank", question, val) > 0
    : null;

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Complete o verso com a palavra que falta:
      </Typography>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: "block", mb: 2, fontStyle: "italic" }}
      >
        🇧🇷 {question.translation}
      </Typography>

      {/* Verso com o espaço em branco */}
      <Typography
        variant="h6"
        fontWeight={500}
        sx={{ mb: 3, lineHeight: 2, fontFamily: "monospace" }}
      >
        {question.prompt.split("___").map((part, i, arr) => (
          <span key={i}>
            {part}
            {i < arr.length - 1 && (
              <Box
                component="span"
                sx={{
                  display: "inline-block",
                  minWidth: 100,
                  mx: 0.5,
                  borderBottom: `2px solid ${revealed ? (correct ? "#1DB954" : "#f44336") : "#1DB954"}`,
                  color: revealed
                    ? correct
                      ? "#1DB954"
                      : "#f44336"
                    : "inherit",
                  textAlign: "center",
                  verticalAlign: "bottom",
                }}
              >
                {revealed ? question.answer : val}
              </Box>
            )}
          </span>
        ))}
      </Typography>

      {!revealed && (
        <TextField
          fullWidth
          size="small"
          placeholder="Digite a palavra…"
          value={val}
          onChange={(e) => {
            setVal(e.target.value);
            onAnswer(e.target.value);
          }}
          slotProps={{ input: { style: { fontFamily: "monospace" } } }}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 2,
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: "#1DB954",
              },
            },
          }}
        />
      )}

      {revealed && (
        <Alert
          icon={correct ? <Check /> : <Close />}
          severity={correct ? "success" : "error"}
          sx={{ borderRadius: 2, mt: 1 }}
        >
          {correct ? "Correto! 🎉" : `A resposta era: "${question.answer}"`}
        </Alert>
      )}
    </Box>
  );
}

// ─ Componente: Múltipla Escolha
function MultipleChoiceQuestion({ question, onAnswer, revealed }) {
  const [selected, setSelected] = useState(null);

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
        Qual linha em inglês corresponde a esta tradução?
      </Typography>
      <Paper
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 2,
          bgcolor: "rgba(29,185,84,0.08)",
          border: "1px solid rgba(29,185,84,0.2)",
        }}
      >
        <Typography variant="body1" fontStyle="italic">
          🇧🇷 "{question.prompt}"
        </Typography>
      </Paper>

      <Box sx={{ display: "grid", gap: 1.5 }}>
        {question.options.map((opt, i) => {
          const isCorrect = opt === question.answer;
          const isSelected = opt === selected;
          const borderColor = revealed
            ? isCorrect
              ? "#1DB954"
              : isSelected
                ? "#f44336"
                : "rgba(255,255,255,0.1)"
            : isSelected
              ? "#1DB954"
              : "rgba(255,255,255,0.1)";
          const bgcolor = revealed
            ? isCorrect
              ? "rgba(29,185,84,0.1)"
              : isSelected
                ? "rgba(244,67,54,0.08)"
                : "rgba(255,255,255,0.03)"
            : isSelected
              ? "rgba(29,185,84,0.08)"
              : "rgba(255,255,255,0.03)";

          return (
            <Box
              key={i}
              onClick={() => {
                if (!revealed) {
                  setSelected(opt);
                  onAnswer(opt);
                }
              }}
              sx={{
                p: 2,
                borderRadius: 2,
                border: `1px solid ${borderColor}`,
                bgcolor,
                cursor: revealed ? "default" : "pointer",
                transition: "all 0.15s",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                "&:hover": !revealed
                  ? { borderColor: "#1DB954", bgcolor: "rgba(29,185,84,0.06)" }
                  : {},
              }}
            >
              <Box
                sx={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  border: `1px solid ${borderColor}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  flexShrink: 0,
                  color: revealed && isCorrect ? "#1DB954" : "text.secondary",
                }}
              >
                {revealed && isCorrect ? (
                  <Check sx={{ fontSize: 16 }} />
                ) : (
                  String.fromCharCode(65 + i)
                )}
              </Box>
              <Typography variant="body2">{opt}</Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

// ─ Mapa de componentes por tipo de atividade
const QUESTION_COMPONENTS = {
  fill_blank: FillBlankQuestion,
  multiple_choice: MultipleChoiceQuestion,
};

const ACTIVITY_COLORS = { fill_blank: "#1DB954", multiple_choice: "#03DAC5" };
const ACTIVITY_EMOJIS = { fill_blank: "✏️", multiple_choice: "🎯" };

// ─ Página principal
export default function AtividadePage() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const actType = searchParams.get("type") ?? "fill_blank";

  const [song, setSong] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    async function load() {
      const [songData, lyricsData] = await Promise.all([
        getSong(id),
        getSongLyrics(id),
      ]);
      if (songData) setSong(enrichSong(songData, lyricsData));
      setLoadingData(false);
    }
    load();
  }, [id]);

  const allActivities = song ? getActivitiesForSong(song) : [];
  const activity =
    allActivities.find((a) => a.type === actType) ?? allActivities[0];
  const questions = activity?.questions ?? [];

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [revealed, setRevealed] = useState(false);
  const [scores, setScores] = useState({});
  const [finished, setFinished] = useState(false);

  const current = questions[step];
  const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
  const maxScore = questions.length * 10;
  const color = ACTIVITY_COLORS[actType] ?? "#1DB954";

  function handleConfirm() {
    const pts = scoreAnswer(actType, current, answers[step] ?? "");
    setScores((prev) => ({ ...prev, [step]: pts }));
    setRevealed(true);
  }

  function handleNext() {
    if (step < questions.length - 1) {
      setStep(step + 1);
      setRevealed(false);
    } else {
      setFinished(true);
    }
  }

  function handleRestart() {
    setStep(0);
    setAnswers({});
    setScores({});
    setRevealed(false);
    setFinished(false);
  }

  if (loadingData)
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
        <CircularProgress sx={{ color: "#1DB954" }} />
      </Box>
    );

  if (!song || !activity)
    return (
      <Box sx={{ textAlign: "center", py: 10 }}>
        <Typography color="text.secondary">
          Atividade não encontrada.
        </Typography>
        <Button component={Link} href="/musicas" sx={{ mt: 2 }}>
          Voltar
        </Button>
      </Box>
    );

  // ─ Tela de resultado final
  if (finished) {
    const pct = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
    const grade =
      pct >= 90
        ? { label: "Incrível! 🏆", color: "#FFD700" }
        : pct >= 70
          ? { label: "Muito bem! 🎉", color: "#1DB954" }
          : pct >= 50
            ? { label: "Bom esforço! 💪", color: "#FFB74D" }
            : { label: "Continue praticando! 🎵", color: "#BB86FC" };

    return (
      <Fade in>
        <Box sx={{ maxWidth: 500, mx: "auto", textAlign: "center", py: 6 }}>
          <Typography sx={{ fontSize: 72, mb: 2 }}>
            {ACTIVITY_EMOJIS[actType]}
          </Typography>
          <Typography
            variant="h4"
            fontWeight={700}
            sx={{ color: grade.color, mb: 1 }}
          >
            {grade.label}
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 4 }}>
            {activity.label} — {song.title}
          </Typography>

          {/* Pontuação em círculo SVG */}
          <Box
            sx={{
              position: "relative",
              width: 140,
              height: 140,
              mx: "auto",
              mb: 4,
            }}
          >
            <svg
              width="140"
              height="140"
              style={{ transform: "rotate(-90deg)" }}
            >
              <circle
                cx="70"
                cy="70"
                r="58"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="10"
              />
              <circle
                cx="70"
                cy="70"
                r="58"
                fill="none"
                stroke={grade.color}
                strokeWidth="10"
                strokeDasharray={`${2 * Math.PI * 58}`}
                strokeDashoffset={`${2 * Math.PI * 58 * (1 - pct / 100)}`}
                strokeLinecap="round"
                style={{ transition: "stroke-dashoffset 1s ease" }}
              />
            </svg>
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Typography
                variant="h4"
                fontWeight={700}
                sx={{ color: grade.color }}
              >
                {pct}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {totalScore}/{maxScore} pts
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", gap: 2, justifyContent: "center" }}>
            <Button
              variant="outlined"
              startIcon={<Replay />}
              onClick={handleRestart}
              sx={{
                borderRadius: 50,
                textTransform: "none",
                borderColor: "rgba(255,255,255,0.2)",
                color: "text.secondary",
              }}
            >
              Tentar novamente
            </Button>
            <Button
              component={Link}
              href={`/musicas/${id}`}
              variant="contained"
              sx={{
                borderRadius: 50,
                textTransform: "none",
                bgcolor: color,
                color: "#fff",
                "&:hover": { bgcolor: color },
              }}
            >
              Voltar à música
            </Button>
          </Box>
        </Box>
      </Fade>
    );
  }

  // ─ Tela da questão
  const QuestionComponent = QUESTION_COMPONENTS[actType];
  const progress = questions.length > 0 ? (step / questions.length) * 100 : 0;

  return (
    <Box sx={{ maxWidth: 720, mx: "auto" }}>
      {/* Cabeçalho */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
        <Button
          component={Link}
          href={`/musicas/${id}`}
          startIcon={<ArrowBack />}
          sx={{ color: "text.secondary", textTransform: "none", minWidth: 0 }}
        >
          Voltar
        </Button>
        <Box sx={{ flex: 1 }}>
          <Typography variant="body2" color="text.secondary" noWrap>
            {song.title}
          </Typography>
          <Typography variant="caption" color={color} fontWeight={600}>
            {activity.label}
          </Typography>
        </Box>
        <Chip
          label={`${step + 1} / ${questions.length}`}
          size="small"
          sx={{ bgcolor: `${color}18`, color, fontWeight: 600 }}
        />
      </Box>

      {/* Barra de progresso */}
      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{
          mb: 3,
          height: 4,
          borderRadius: 2,
          bgcolor: "rgba(255,255,255,0.06)",
          "& .MuiLinearProgress-bar": { bgcolor: color, borderRadius: 2 },
        }}
      />

      {/* Card da questão */}
      <Paper
        sx={{
          p: 4,
          borderRadius: 4,
          bgcolor: "background.paper",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
          <Typography sx={{ fontSize: 28 }}>
            {ACTIVITY_EMOJIS[actType]}
          </Typography>
          <Typography variant="h6" fontWeight={600}>
            Questão {step + 1}
          </Typography>
        </Box>

        {QuestionComponent && (
          <QuestionComponent
            question={current}
            onAnswer={(val) => setAnswers((prev) => ({ ...prev, [step]: val }))}
            revealed={revealed}
          />
        )}

        <Box
          sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 4 }}
        >
          {!revealed ? (
            <Button
              variant="contained"
              onClick={handleConfirm}
              disabled={!answers[step]}
              sx={{
                borderRadius: 50,
                textTransform: "none",
                px: 4,
                bgcolor: color,
                "&:hover": { bgcolor: color },
              }}
            >
              Confirmar
            </Button>
          ) : (
            <Button
              variant="contained"
              endIcon={<ArrowForward />}
              onClick={handleNext}
              sx={{
                borderRadius: 50,
                textTransform: "none",
                px: 4,
                bgcolor: color,
                "&:hover": { bgcolor: color },
              }}
            >
              {step < questions.length - 1 ? "Próxima" : "Ver resultado"}
            </Button>
          )}
        </Box>
      </Paper>
    </Box>
  );
}
