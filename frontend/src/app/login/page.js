"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/admin/api";

import {
  Box,
  Button,
  Paper,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
} from "@mui/material";

import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

// Colours from src/theme/theme.js (primary.main / footer.main) on a dark background
const GREEN = "#187b3d";
const GREEN_HOVER = "#13662f";
const BG = "#1b1f1d";

const labelSx = {
  color: "#f1f3f2",
  fontSize: "15px",
  fontWeight: 500,
  mb: "10px",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    height: "44px",
    backgroundColor: "#e2e8ee",
    borderRadius: "4px",
    color: "#111",
    "& fieldset": { border: "2px solid transparent" },
    "&:hover fieldset": { border: "2px solid transparent" },
    "&.Mui-focused fieldset": { border: `2px solid ${GREEN}` },
  },
  "& .MuiInputBase-input": { color: "#111" },
};

export default function Login() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Where to go after signing in (e.g. /login?next=/admin/blogs)
  const nextUrl = () => {
    const next = new URLSearchParams(window.location.search).get("next") || "";
    return next.startsWith("/admin") ? next : "/admin";
  };

  // Already signed in → straight to the admin panel
  useEffect(() => {
    api.get("/api/auth/me").then(() => router.replace(nextUrl())).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Enter your username and password.");
      return;
    }
    setLoading(true);
    try {
      await api.post("/api/auth/login", { username, password });
      router.replace(nextUrl());
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        width: "100%",
        backgroundColor: BG,
        // soft green glow in the top-left, like the reference's red glow
        backgroundImage:
          "radial-gradient(circle at 20% 20%, rgba(24,123,61,0.75) 0%, rgba(24,123,61,0.35) 18%, rgba(24,123,61,0.08) 34%, rgba(24,123,61,0) 45%)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        p: 2,
        boxSizing: "border-box",
      }}
    >
      <Paper
        component="form"
        onSubmit={handleSubmit}
        noValidate
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 616,
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.025) 35%, rgba(255,255,255,0.02) 100%)",
          backdropFilter: "blur(6px)",
          border: "1px solid rgba(255,255,255,0.22)",
          borderRadius: "8px",
          boxShadow: "none",
          p: { xs: "56px 24px 48px", sm: "88px 70px 70px" },
          boxSizing: "border-box",
        }}
      >
        <Box
          component="img"
          src="/logo_white.png"
          alt="Great Wall AAC Blocks & Panels"
          sx={{ width: { xs: 200, sm: 240 }, height: "auto", display: "block", mx: "auto", mb: "28px" }}
        />

        <Box sx={{ mb: "22px" }}>
          <Typography component="label" htmlFor="login-username" sx={{ ...labelSx, display: "block" }}>
            Username
          </Typography>
          <TextField
            id="login-username"
            fullWidth
            variant="outlined"
            name="username"
            autoComplete="username"
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            sx={inputSx}
          />
        </Box>

        <Box sx={{ mb: "20px" }}>
          <Typography component="label" htmlFor="login-password" sx={{ ...labelSx, display: "block" }}>
            Password
          </Typography>
          <TextField
            id="login-password"
            fullWidth
            type={showPassword ? "text" : "password"}
            variant="outlined"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={inputSx}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((v) => !v)}
                      edge="end"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      sx={{ color: "#555" }}
                    >
                      {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>

        {error && (
          <Typography role="alert" sx={{ color: "#ff8a80", fontSize: "14px", mt: "-6px", mb: "14px" }}>
            {error}
          </Typography>
        )}

        <Button
          type="submit"
          disabled={loading}
          fullWidth
          variant="contained"
          disableElevation
          sx={{
            height: "44px",
            backgroundColor: GREEN,
            color: "#fff",
            fontSize: "17px",
            fontWeight: 400,
            borderRadius: "4px",
            textTransform: "uppercase",
            "&:hover": { backgroundColor: GREEN_HOVER },
            "&.Mui-disabled": { backgroundColor: GREEN, color: "rgba(255,255,255,0.7)" },
          }}
        >
          {loading ? "Signing in…" : "Login"}
        </Button>
      </Paper>
    </Box>
  );
}