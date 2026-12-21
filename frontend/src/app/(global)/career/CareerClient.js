"use client";

import { useMemo, useState } from "react";
import { Alert, Box, Button, CircularProgress, Container, Grid, MenuItem, Snackbar, Stack, TextField, Typography } from "@mui/material";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";

import theme from "@/theme/theme";
import JobOpenings from "@/components/ui/JobOpenings";

// Applications go straight to the API (saved in the admin → Job Applications, and emailed to the career inbox)
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");
const MAX_RESUME_BYTES = 3 * 1024 * 1024;
const RESUME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const initialForm = { name: "", email: "", phone: "", address: "", coverLetter: "" };

export default function Career({ jobs = null }) {
  const openJobs = useMemo(() => (jobs || []).filter((j) => j.acceptingApplications), [jobs]);
  const closedJobs = useMemo(() => (jobs || []).filter((j) => !j.acceptingApplications && j.applicationRemarks), [jobs]);

  const [jobId, setJobId] = useState("");
  const [form, setForm] = useState(initialForm);
  const [resume, setResume] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState({ open: false, severity: "success", text: "" });

  // The job the form is for: the one picked from "Apply", else the first open job
  const selectedJob = openJobs.find((j) => String(j.id) === String(jobId)) || openJobs[0] || null;

  const showToast = (severity, text) => setToast({ open: true, severity, text });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!RESUME_TYPES.includes(file.type)) return showToast("error", "Please upload your resume as PDF, DOC or DOCX.");
    if (file.size > MAX_RESUME_BYTES) return showToast("error", "The file is too large. Maximum 3 MB.");
    setResume(file);
    setFieldErrors((prev) => ({ ...prev, resume: undefined }));
  };

  // "Apply for this role" on a job card
  const handleApply = (job) => {
    setJobId(String(job.id));
    setFieldErrors({});
    document.getElementById("apply")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedJob || submitting) return;

    setSubmitting(true);
    setFieldErrors({});
    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => body.append(k, v));
      if (resume) body.append("resume", resume);

      const res = await fetch(`${API_BASE}/api/public/jobs/${selectedJob.id}/apply`, { method: "POST", body });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        showToast("success", data.message || "Thank you! Your application has been submitted.");
        setForm(initialForm);
        setResume(null);
      } else {
        setFieldErrors(data.fields || {});
        showToast("error", data.error || "Something went wrong. Please try again.");
      }
    } catch {
      showToast("error", "Unable to submit your application. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const err = (name) => Boolean(fieldErrors[name]);
  const helper = (name) => fieldErrors[name] || " ";

  return (
    <>
      <Snackbar
        open={toast.open}
        autoHideDuration={5000}
        onClose={(_, reason) => reason !== "clickaway" && setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert onClose={() => setToast((t) => ({ ...t, open: false }))} severity={toast.severity} variant="filled" sx={{ width: "100%" }}>
          {toast.text}
        </Alert>
      </Snackbar>

      {/* Open positions from the CMS */}
      <JobOpenings jobs={jobs} onApply={handleApply} />

      {/* Application form */}
      <Box id="apply" sx={{ py: 10, scrollMarginTop: "80px" }}>
        <Container maxWidth="md">
          <Box px={{ xs: 2, sm: 5, md: 10 }}>
            <Typography sx={{ fontSize: { xs: "2rem", md: "3rem" }, fontWeight: 600, mb: 1, textAlign: "center", color: theme.palette.secondary.text }}>
              Join Us & Grow Fast
            </Typography>

            {!jobs || jobs.length === 0 ? (
              <Typography sx={{ textAlign: "center", color: "#666" }}>
                There are no open positions right now. Please check back soon.
              </Typography>
            ) : !selectedJob ? (
              // Every position is closed: show the remarks the admin wrote
              <Stack spacing={2} sx={{ textAlign: "center" }}>
                {(closedJobs.length ? closedJobs : jobs).map((j) => (
                  <Typography key={j.id} sx={{ color: theme.palette.primary.text, whiteSpace: "pre-line" }}>
                    {j.applicationRemarks || `Applications for ${j.title} are closed.`}
                  </Typography>
                ))}
              </Stack>
            ) : (
              <>
                <Typography sx={{ textAlign: "center", color: "#666", mb: 4 }}>
                  Applying for: <strong>{selectedJob.title}</strong>
                </Typography>

                <form onSubmit={handleSubmit} noValidate>
                  <Grid container spacing={3}>
                    {openJobs.length > 1 && (
                      <Grid size={{ xs: 12 }}>
                        <TextField select fullWidth size="small" label="Position" value={selectedJob.id} onChange={(e) => setJobId(e.target.value)}>
                          {openJobs.map((j) => <MenuItem key={j.id} value={j.id}>{j.title}</MenuItem>)}
                        </TextField>
                      </Grid>
                    )}

                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField required name="name" label="Full Name" fullWidth size="small" value={form.name} onChange={handleChange} error={err("name")} helperText={helper("name")} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField required name="email" type="email" label="Email" fullWidth size="small" value={form.email} onChange={handleChange} error={err("email")} helperText={helper("email")} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField required name="phone" label="Mobile Number" fullWidth size="small" value={form.phone} onChange={handleChange} error={err("phone")} helperText={helper("phone")} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField required name="address" label="Address" fullWidth size="small" value={form.address} onChange={handleChange} error={err("address")} helperText={helper("address")} />
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField name="coverLetter" label="Cover Letter" placeholder="Keep it within 200 words." multiline minRows={4} maxRows={10} fullWidth value={form.coverLetter} onChange={handleChange} />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                      <Button
                        component="label"
                        variant={resume ? "outlined" : "contained"}
                        color={err("resume") ? "error" : resume ? "inherit" : "success"}
                        startIcon={<AttachFileIcon />}
                        sx={{ textTransform: "none", width: "100%", py: 1 }}
                        endIcon={resume ? (
                          <IconButton size="small" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setResume(null); }}>
                            <CloseIcon fontSize="small" />
                          </IconButton>
                        ) : null}
                      >
                        {resume ? resume.name : "Upload Resume *"}
                        <input type="file" accept=".pdf,.doc,.docx" hidden onChange={handleFileChange} />
                      </Button>
                      <Typography variant="caption" display="block" sx={{ mt: 1, color: err("resume") ? "error.main" : theme.palette.primary.main }}>
                        {fieldErrors.resume || "PDF, DOC or DOCX only (maximum 3 MB)"}
                      </Typography>
                    </Grid>

                    <Grid size={{ xs: 12 }} sx={{ display: "flex", justifyContent: "center" }}>
                      <Button type="submit" variant="contained" disabled={submitting} disableElevation sx={{ borderRadius: 20, px: 5, py: 1.2, textTransform: "none", minWidth: 200 }}>
                        {submitting ? <CircularProgress size={22} color="inherit" /> : "Submit Application"}
                      </Button>
                    </Grid>
                  </Grid>
                </form>
              </>
            )}
          </Box>
        </Container>
      </Box>
    </>
  );
}
