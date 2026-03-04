// ============================================================
// BRACKET PICKS APP — Full Single-Page App
// Requires: npm install @supabase/supabase-js
// Set your env vars in .env:
//   VITE_SUPABASE_URL=https://xxxx.supabase.co
//   VITE_SUPABASE_ANON_KEY=your-anon-key
// ============================================================

import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

// ─── SUPABASE CLIENT ──────────────────────────────────────────────────────────
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const C = {
  bg:          "#080f1c",
  surface:     "#0d1829",
  surfaceHigh: "#111e33",
  border:      "#1a2740",
  borderHover: "#2a3f60",
  accent:      "#3b82f6",
  accentDark:  "#1d4ed8",
  picked:      "#1d4ed8",
  pickedBg:    "rgba(29,78,216,0.15)",
  correct:     "#16a34a",
  correctBg:   "rgba(22,163,74,0.12)",
  incorrect:   "#dc2626",
  incorrectBg: "rgba(220,38,38,0.10)",
  champion:    "#f59e0b",
  championBg:  "rgba(245,158,11,0.12)",
  text:        "#e2e8f0",
  textMuted:   "#94a3b8",
  dim:         "#334155",
  connector:   "#1e3a5f",
  danger:      "#ef4444",
  success:     "#22c55e",
};

// ─── SHARED UI COMPONENTS ─────────────────────────────────────────────────────
const fonts = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@400;500&display=swap');`;

function Spinner({ size = 20, color = C.accent }) {
  return (
    <span style={{
      display: "inline-block", width: size, height: size,
      border: `2px solid ${color}33`, borderTopColor: color,
      borderRadius: "50%", animation: "spin 0.7s linear infinite",
      flexShrink: 0,
    }} />
  );
}

function Button({ children, onClick, disabled, variant = "primary", size = "md", style: s }) {
  const base = {
    border: "none", borderRadius: "7px", cursor: disabled ? "not-allowed" : "pointer",
    fontFamily: "'DM Mono', monospace", letterSpacing: "0.06em", textTransform: "uppercase",
    transition: "all 0.15s ease", display: "inline-flex", alignItems: "center",
    justifyContent: "center", gap: "8px", opacity: disabled ? 0.45 : 1,
    fontSize: size === "sm" ? "11px" : "12px",
    padding: size === "sm" ? "6px 12px" : "10px 20px",
  };
  const variants = {
    primary:  { background: `linear-gradient(135deg, ${C.accentDark}, ${C.accent})`, color: "#fff" },
    ghost:    { background: "transparent", color: C.textMuted, border: `1px solid ${C.border}` },
    danger:   { background: "rgba(239,68,68,0.12)", color: C.danger, border: `1px solid rgba(239,68,68,0.25)` },
    success:  { background: "rgba(34,197,94,0.12)", color: C.success, border: `1px solid rgba(34,197,94,0.25)` },
  };
  return (
    <button onClick={disabled ? undefined : onClick} style={{ ...base, ...variants[variant], ...s }}>
      {children}
    </button>
  );
}

function Input({ label, type = "text", value, onChange, placeholder, style: s }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      {label && <label style={{ fontSize: "11px", color: C.textMuted, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'DM Mono', monospace" }}>{label}</label>}
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{
          background: C.surface, border: `1px solid ${C.border}`, borderRadius: "7px",
          padding: "10px 14px", color: C.text, fontSize: "14px", fontFamily: "'Syne', sans-serif",
          outline: "none", width: "100%", ...s,
        }}
      />
    </div>
  );
}

function Card({ children, style: s, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: "12px", padding: "24px", ...s,
    }}>
      {children}
    </div>
  );
}

function Toast({ message, type = "success", onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, []);
  return (
    <div style={{
      position: "fixed", bottom: "24px", left: "50%", transform: "translateX(-50%)",
      background: type === "error" ? "rgba(239,68,68,0.15)" : "rgba(34,197,94,0.15)",
      border: `1px solid ${type === "error" ? C.danger : C.success}`,
      color: type === "error" ? "#fca5a5" : "#86efac",
      borderRadius: "8px", padding: "12px 24px", fontSize: "13px",
      fontFamily: "'DM Mono', monospace", zIndex: 999,
      animation: "fadeUp 0.2s ease",
    }}>
      {message}
    </div>
  );
}

// ─── AUTH SCREEN ──────────────────────────────────────────────────────────────
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handle = async () => {
    setLoading(true); setError(null);
    try {
      if (mode === "login") {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { display_name: displayName || email.split("@")[0] } }
        });
        if (error) throw error;
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: C.bg,
      backgroundImage: "radial-gradient(ellipse at 20% 40%, rgba(59,130,246,0.07) 0%, transparent 55%), radial-gradient(ellipse at 80% 60%, rgba(245,158,11,0.04) 0%, transparent 50%)",
    }}>
      <div style={{ width: "100%", maxWidth: "380px", padding: "24px" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontSize: "32px", fontWeight: 800, letterSpacing: "-0.02em", color: C.text }}>
            Bracket<span style={{ color: C.accent }}>.</span>
          </div>
          <div style={{ fontSize: "13px", color: C.textMuted, marginTop: "6px", fontFamily: "'DM Mono', monospace" }}>
            Conference Tournament Picks
          </div>
        </div>

        <Card>
          <div style={{ display: "flex", gap: "4px", marginBottom: "24px" }}>
            {["login", "signup"].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                flex: 1, padding: "8px", background: mode === m ? C.accentDark : "transparent",
                border: `1px solid ${mode === m ? C.accent : C.border}`, borderRadius: "6px",
                color: mode === m ? "#fff" : C.textMuted, cursor: "pointer",
                fontFamily: "'DM Mono', monospace", fontSize: "11px",
                letterSpacing: "0.08em", textTransform: "uppercase",
              }}>
                {m === "login" ? "Log In" : "Sign Up"}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {mode === "signup" && (
              <Input label="Display Name" value={displayName} onChange={setDisplayName} placeholder="Your name" />
            )}
            <Input label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
            <Input label="Password" type="password" value={password} onChange={setPassword} placeholder="••••••••" />
          </div>

          {error && (
            <div style={{ marginTop: "14px", fontSize: "12px", color: "#fca5a5", fontFamily: "'DM Mono', monospace", lineHeight: 1.5 }}>
              {error}
            </div>
          )}

          <Button onClick={handle} disabled={loading} style={{ width: "100%", marginTop: "20px" }}>
            {loading ? <Spinner size={14} color="#fff" /> : mode === "login" ? "Log In" : "Create Account"}
          </Button>
        </Card>
      </div>
    </div>
  );
}

// ─── TOURNAMENT LIST ──────────────────────────────────────────────────────────
function TournamentList({ profile, onSelect, onAdmin }) {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("tournaments").select("*").order("created_at", { ascending: false })
      .then(({ data }) => { setTournaments(data || []); setLoading(false); });
  }, []);

  const statusColor = { upcoming: C.textMuted, in_progress: C.accent, completed: C.success };
  const statusLabel = { upcoming: "Upcoming", in_progress: "Live", completed: "Final" };

  return (
    <div style={{ maxWidth: "680px", margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", marginBottom: "32px" }}>
        <div>
          <div style={{ fontSize: "24px", fontWeight: 800 }}>Tournaments</div>
          <div style={{ fontSize: "12px", color: C.textMuted, fontFamily: "'DM Mono', monospace", marginTop: "2px" }}>
            Hey, {profile.display_name}
          </div>
        </div>
        {profile.role === "admin" && (
          <Button onClick={onAdmin} variant="ghost" size="sm" style={{ marginLeft: "auto" }}>
            ⚙ Admin
          </Button>
        )}
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><Spinner /></div>
      ) : tournaments.length === 0 ? (
        <Card style={{ textAlign: "center", color: C.textMuted, padding: "48px" }}>
          No tournaments yet.{profile.role === "admin" ? " Create one in the admin panel." : " Check back soon!"}
        </Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {tournaments.map(t => (
            <Card key={t.id} style={{ cursor: "pointer", transition: "border-color 0.15s" }}
              onClick={() => onSelect(t)}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: "16px" }}>{t.name}</div>
                  <div style={{ fontSize: "12px", color: C.textMuted, fontFamily: "'DM Mono', monospace", marginTop: "4px" }}>
                    {t.conference} · {t.total_teams} teams · {t.dates || t.year}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" }}>
                  <span style={{
                    fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em",
                    color: statusColor[t.status], textTransform: "uppercase",
                  }}>
                    {statusLabel[t.status]}
                  </span>
                  {t.picks_locked && (
                    <span style={{ fontSize: "10px", color: C.dim, fontFamily: "'DM Mono', monospace" }}>🔒 Locked</span>
                  )}
                </div>
                <span style={{ color: C.dim, fontSize: "18px" }}>›</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── BRACKET SCREEN ───────────────────────────────────────────────────────────
function TeamSlot({ team, isPicked, resultStatus, onClick, locked, isChampion }) {
  const [hov, setHov] = useState(false);
  if (!team) return (
    <div style={{ height: "36px", display: "flex", alignItems: "center", padding: "0 10px", color: C.dim, fontSize: "12px", fontStyle: "italic" }}>TBD</div>
  );

  let bg = "transparent", bc = "transparent", tc = C.text, sc = C.dim;
  if (isChampion) { bg = C.championBg; bc = C.champion; tc = C.champion; }
  else if (resultStatus === "correct") { bg = C.correctBg; bc = C.correct; tc = "#4ade80"; }
  else if (resultStatus === "incorrect") { bg = C.incorrectBg; bc = C.incorrect; tc = "#f87171"; sc = "#7f1d1d"; }
  else if (isPicked) { bg = C.pickedBg; bc = C.picked; tc = "#93c5fd"; }
  else if (hov && !locked) { bg = "rgba(59,130,246,0.07)"; bc = C.borderHover; }

  const icon = resultStatus === "correct" ? "✓" : resultStatus === "incorrect" ? "✗" : isChampion ? "🏆" : null;

  return (
    <div onClick={() => !locked && onClick && onClick(team)}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        height: "36px", display: "flex", alignItems: "center", padding: "0 10px", gap: "8px",
        background: bg, borderLeft: `3px solid ${bc}`, cursor: locked || !onClick ? "default" : "pointer",
        transition: "all 0.15s ease", borderRadius: "0 4px 4px 0", userSelect: "none",
      }}>
      {team.seed != null && (
        <span style={{ fontSize: "10px", fontWeight: 700, color: sc, minWidth: "16px", textAlign: "right", fontFamily: "'DM Mono', monospace" }}>{team.seed}</span>
      )}
      <span style={{ fontSize: "13px", fontWeight: isPicked || isChampion ? 600 : 400, color: tc, flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {team.name}
      </span>
      {icon && <span style={{ fontSize: "12px", color: bc, marginLeft: "auto" }}>{icon}</span>}
    </div>
  );
}

function MatchupCard({ matchup, picks, onPick, locked, isChampionship }) {
  const p1 = picks[matchup.id] === matchup.team1?.id;
  const p2 = picks[matchup.id] === matchup.team2?.id;
  const getStatus = (picked, teamId) => {
    if (!picked || !teamId) return "none";
    if (!matchup.winner_id) return "picked";
    return teamId === matchup.winner_id ? "correct" : "incorrect";
  };

  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`, borderRadius: "8px",
      overflow: "hidden", width: "180px", flexShrink: 0,
      boxShadow: isChampionship ? `0 0 28px rgba(245,158,11,0.1)` : "none",
    }}>
      {isChampionship && matchup.winner_id && (
        <div style={{ background: C.championBg, borderBottom: `1px solid rgba(245,158,11,0.2)`, padding: "3px 10px", fontSize: "10px", letterSpacing: "0.12em", textTransform: "uppercase", color: C.champion, fontFamily: "'DM Mono', monospace", textAlign: "center" }}>Champion</div>
      )}
      <TeamSlot team={matchup.team1} isPicked={p1} resultStatus={p1 ? getStatus(p1, matchup.team1?.id) : "none"} onClick={t => onPick(matchup.id, t.id)} locked={locked} isChampion={isChampionship && matchup.winner_id === matchup.team1?.id} />
      <div style={{ height: "1px", background: C.border }} />
      <TeamSlot team={matchup.team2} isPicked={p2} resultStatus={p2 ? getStatus(p2, matchup.team2?.id) : "none"} onClick={t => onPick(matchup.id, t.id)} locked={locked} isChampion={isChampionship && matchup.winner_id === matchup.team2?.id} />
    </div>
  );
}

function Connectors({ count }) {
  const cardH = 73, gap = 24;
  const totalH = cardH * count + gap * (count - 1);
  const pairs = Math.floor(count / 2);
  const slotH = 36;
  return (
    <svg width="32" height={totalH} style={{ flexShrink: 0, overflow: "visible" }}>
      {Array.from({ length: pairs }).map((_, i) => {
        const y1 = i * 2 * (cardH + gap) + slotH + slotH / 2;
        const y2 = (i * 2 + 1) * (cardH + gap) + slotH / 2;
        const ym = (y1 + y2) / 2;
        return (
          <g key={i}>
            <path d={`M 0 ${y1} H 16 V ${ym}`} fill="none" stroke={C.connector} strokeWidth="1.5" />
            <path d={`M 0 ${y2} H 16 V ${ym}`} fill="none" stroke={C.connector} strokeWidth="1.5" />
            <line x1="16" y1={ym} x2="32" y2={ym} stroke={C.connector} strokeWidth="1.5" />
          </g>
        );
      })}
    </svg>
  );
}

function BracketScreen({ tournament, profile, onBack }) {
  const [rounds, setRounds] = useState([]);
  const [picks, setPicks] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => setToast({ message, type });

  useEffect(() => {
    const load = async () => {
      console.log("Loading bracket for tournament:", tournament.id);

      const { data: roundData } = await supabase
        .from("rounds").select("*")
        .eq("tournament_id", tournament.id)
        .order("round_number");
      console.log("Rounds loaded:", roundData);

      const { data: matchupData } = await supabase
        .from("matchups")
        .select(`*, team1:team1_id(id,name,seed), team2:team2_id(id,name,seed), winner:winner_team_id(id,name,seed)`)
        .eq("tournament_id", tournament.id)
        .order("position");
      console.log("Matchups loaded:", matchupData);

      const { data: pickData } = await supabase
        .from("picks")
        .select("matchup_id, picked_team_id")
        .eq("tournament_id", tournament.id)
        .eq("user_id", profile.id);
      console.log("Picks loaded:", pickData);

      const existingPicks = {};
      (pickData || []).forEach(p => { existingPicks[p.matchup_id] = p.picked_team_id; });

      const assembled = (roundData || []).map(r => ({
        ...r,
        matchups: (matchupData || [])
          .filter(m => m.round_id === r.id)
          .map(m => ({ ...m, winner_id: m.winner?.id || null }))
      }));

      let reconstructed = assembled;
      try {
        assembled.forEach((round, srcRoundIdx) => {
          round.matchups.forEach((matchup, srcMatchupIdx) => {
            const pickedTeamId = existingPicks[matchup.id];
            if (!pickedTeamId) return;
            const srcMatchup = reconstructed[srcRoundIdx].matchups[srcMatchupIdx];
            const pickedTeam = pickedTeamId === srcMatchup.team1?.id ? srcMatchup.team1 : srcMatchup.team2;
            if (!pickedTeam) return;
            const nextRoundIdx = srcRoundIdx + 1;
            if (nextRoundIdx >= reconstructed.length) return;
            let nextMatchupIdx, isSlot1;
            if (srcRoundIdx === 0) {
              nextMatchupIdx = srcMatchupIdx;
              isSlot1 = false;
            } else {
              nextMatchupIdx = Math.floor(srcMatchupIdx / 2);
              isSlot1 = srcMatchupIdx % 2 === 0;
            }
            reconstructed = reconstructed.map((r, ri) => ri !== nextRoundIdx ? r : {
              ...r,
              matchups: r.matchups.map((m, mi) => mi !== nextMatchupIdx ? m : {
                ...m,
                team1: isSlot1 ? pickedTeam : m.team1,
                team2: !isSlot1 ? pickedTeam : m.team2,
              })
            });
          });
        });
      } catch(e) {
        console.error("Reconstruction error:", e);
      }

      setRounds(reconstructed);
      setPicks(existingPicks);
      setLoading(false);
    };
    load();
  }, [tournament.id, profile.id]);

  const handlePick = (matchupId, teamId) => {
    if (tournament.picks_locked) return;
    let srcRoundIdx = -1, srcMatchupIdx = -1, srcMatchup = null;
    rounds.forEach((r, ri) => r.matchups.forEach((m, mi) => {
      if (m.id === matchupId) { srcRoundIdx = ri; srcMatchupIdx = mi; srcMatchup = m; }
    }));
    if (srcRoundIdx === -1) return;
    const pickedTeam = teamId === srcMatchup.team1?.id ? srcMatchup.team1 : srcMatchup.team2;
    const newPicks = { ...picks, [matchupId]: teamId };
    const nextRoundIdx = srcRoundIdx + 1;
      if (nextRoundIdx < rounds.length) {
        let nextMatchupIdx;
        let isSlot1;

        if (srcRoundIdx === 0) {
          // First round → Quarterfinals: 1-to-1 mapping, winners fill slot 2
          nextMatchupIdx = srcMatchupIdx;
          isSlot1 = false;
        } else {
          // All other rounds: standard bracket pairing
          nextMatchupIdx = Math.floor(srcMatchupIdx / 2);
          isSlot1 = srcMatchupIdx % 2 === 0;
        }
      setRounds(prev => prev.map((r, ri) => ri !== nextRoundIdx ? r : {
        ...r,
        matchups: r.matchups.map((m, mi) => mi !== nextMatchupIdx ? m : {
          ...m,
          team1: isSlot1 ? pickedTeam : m.team1,
          team2: !isSlot1 ? pickedTeam : m.team2,
        })
      }));
    }
    setPicks(newPicks);
  };

  const savePicks = async () => {
    setSaving(true);
    const upserts = Object.entries(picks).map(([matchup_id, picked_team_id]) => ({
      user_id: profile.id,
      tournament_id: tournament.id,
      matchup_id,
      picked_team_id,
    }));
    const { error } = await supabase.from("picks").upsert(upserts, { onConflict: "user_id,matchup_id" });
    setSaving(false);
    if (error) showToast("Failed to save picks: " + error.message, "error");
    else showToast("Picks saved!");
  };

  const totalMatchups = rounds.reduce((a, r) => a + r.matchups.filter(m => !m.is_bye).length, 0);
  const totalPicked = Object.keys(picks).length;
  const totalCorrect = rounds.reduce((a, r) => a + r.matchups.filter(m => m.winner_id && picks[m.id] === m.winner_id).length, 0);
  const totalPoints = rounds.reduce((a, r) => a + r.matchups.filter(m => m.winner_id && picks[m.id] === m.winner_id).length * r.round_number, 0);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
      <Spinner size={32} />
    </div>
  );

  return (
    <div>
      <div style={{
        borderBottom: `1px solid ${C.border}`, padding: "14px 28px",
        display: "flex", alignItems: "center", gap: "16px",
        position: "sticky", top: "57px", zIndex: 9,
        background: "rgba(8,15,28,0.95)", backdropFilter: "blur(8px)",
      }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: C.textMuted, cursor: "pointer", fontSize: "18px", padding: "0 8px 0 0" }}>‹</button>
        <div>
          <div style={{ fontWeight: 700, fontSize: "15px" }}>{tournament.name}</div>
          <div style={{ fontSize: "11px", color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>
            {tournament.picks_locked ? "🔒 Picks Locked" : "✏ Picks Open"}
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "20px" }}>
          {[["PICKS", `${totalPicked}/${totalMatchups}`], ["CORRECT", totalCorrect], ["PTS", totalPoints]].map(([l, v]) => (
            <div key={l} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "9px", color: C.textMuted, fontFamily: "'DM Mono', monospace", letterSpacing: "0.12em" }}>{l}</div>
              <div style={{ fontSize: "18px", fontWeight: 700, lineHeight: 1 }}>{v}</div>
            </div>
          ))}
          <Button onClick={savePicks} disabled={saving || tournament.picks_locked || totalPicked === 0}>
            {saving ? <Spinner size={12} color="#fff" /> : "Save"}
          </Button>
        </div>
      </div>

      <div style={{ overflowX: "auto", padding: "36px 32px 60px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", minWidth: "max-content", gap: 0 }}>
          {rounds.map((round, ri) => {
            const isChamp = ri === rounds.length - 1;
            const cardH = 73, gap = 24;
            const firstH = rounds[0].matchups.length * cardH + (rounds[0].matchups.length - 1) * gap;
            const thisH = round.matchups.length * cardH + (round.matchups.length - 1) * gap;
            const mt = (firstH - thisH) / 2;
            return (
              <div key={round.id} style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: "10px", letterSpacing: "0.14em", textTransform: "uppercase", color: isChamp ? C.champion : C.textMuted, fontFamily: "'DM Mono', monospace", marginBottom: "10px", paddingLeft: "4px" }}>
                  {round.round_name}
                </div>
                <div style={{ marginTop: mt, display: "flex" }}>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    {round.matchups.map((m, mi) => (
                      <div key={m.id} style={{ marginBottom: mi < round.matchups.length - 1 ? `${gap}px` : 0 }}>
                        <MatchupCard matchup={m} picks={picks} onPick={handlePick} locked={tournament.picks_locked} isChampionship={isChamp} />
                      </div>
                    ))}
                  </div>
                  {ri < rounds.length - 1 && round.matchups.length > 1 && <Connectors count={round.matchups.length} />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: "fixed", bottom: "20px", right: "24px", background: "rgba(13,24,41,0.95)", border: `1px solid ${C.border}`, borderRadius: "10px", padding: "10px 16px", display: "flex", gap: "16px", fontSize: "11px", fontFamily: "'DM Mono', monospace", backdropFilter: "blur(8px)" }}>
        {[["#93c5fd", C.picked, "Your pick"], ["#4ade80", C.correct, "Correct"], ["#f87171", C.incorrect, "Incorrect"]].map(([tc, bc, label]) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "3px", height: "14px", background: bc, borderRadius: "2px" }} />
            <span style={{ color: C.textMuted }}>{label}</span>
          </div>
        ))}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onDone={() => setToast(null)} />}
    </div>
  );
}

// ─── LEADERBOARD SCREEN ───────────────────────────────────────────────────────
function LeaderboardScreen({ tournament, profile, onBack }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("leaderboard")
      .select("*")
      .eq("tournament_id", tournament.id)
      .order("rank")
      .then(({ data }) => { setRows(data || []); setLoading(false); });
  }, [tournament.id]);

  const medal = { 1: "🥇", 2: "🥈", 3: "🥉" };

  return (
    <div style={{ maxWidth: "600px", margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "28px" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: C.textMuted, cursor: "pointer", fontSize: "20px" }}>‹</button>
        <div>
          <div style={{ fontWeight: 700, fontSize: "20px" }}>Leaderboard</div>
          <div style={{ fontSize: "12px", color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>{tournament.name}</div>
        </div>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px" }}><Spinner /></div>
      ) : rows.length === 0 ? (
        <Card style={{ textAlign: "center", color: C.textMuted, padding: "48px" }}>No picks submitted yet.</Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {rows.map((row, i) => {
            const isMe = row.user_id === profile.id;
            return (
              <div key={row.user_id} style={{
                background: isMe ? "rgba(29,78,216,0.1)" : C.surface,
                border: `1px solid ${isMe ? C.accentDark : C.border}`,
                borderRadius: "10px", padding: "14px 20px",
                display: "flex", alignItems: "center", gap: "14px",
              }}>
                <div style={{ fontSize: "18px", minWidth: "28px", textAlign: "center", fontFamily: "'DM Mono', monospace", color: C.textMuted }}>
                  {medal[row.rank] || `#${row.rank}`}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: isMe ? 700 : 500, color: isMe ? "#93c5fd" : C.text }}>
                    {row.display_name} {isMe && <span style={{ fontSize: "11px", color: C.textMuted }}>(you)</span>}
                  </div>
                  <div style={{ fontSize: "11px", color: C.textMuted, fontFamily: "'DM Mono', monospace", marginTop: "2px" }}>
                    {row.correct_picks}/{row.total_picks} correct
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "22px", fontWeight: 800, color: i === 0 ? C.champion : C.text, lineHeight: 1 }}>{row.total_points}</div>
                  <div style={{ fontSize: "10px", color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>pts</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── ADMIN PANEL ──────────────────────────────────────────────────────────────
const CLAUDE_SYSTEM_PROMPT = `You are an expert at parsing college basketball tournament bracket PDFs. Return ONLY valid JSON, no markdown, no explanation. Use this exact structure:
{"tournament":{"name":"string","conference":"string","year":2025,"location":null,"dates":null},"rounds":[{"round_number":1,"round_name":"string","matchups":[{"matchup_id":"R1-M1","position":1,"team1":{"name":"string","seed":1},"team2":{"name":"string","seed":2},"is_bye":false,"scheduled_date":null,"scheduled_time":null}]}],"byes":[],"total_teams":8,"notes":null}`;

function AdminPanel({ profile, onBack }) {
  const [tab, setTab] = useState("create");
  const [tournaments, setTournaments] = useState([]);
  const [selectedT, setSelectedT] = useState(null);
  const [file, setFile] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [parsed, setParsed] = useState(null);
  const [pushing, setPushing] = useState(false);
  const [toast, setToast] = useState(null);
  const [matchups, setMatchups] = useState([]);
  const [loadingMatchups, setLoadingMatchups] = useState(false);
  const fileRef = useRef();

  const showToast = (message, type = "success") => setToast({ message, type });

  useEffect(() => {
    supabase.from("tournaments").select("*").order("created_at", { ascending: false })
      .then(({ data }) => setTournaments(data || []));
  }, []);

  useEffect(() => {
    if (!selectedT) return;
    setLoadingMatchups(true);
    supabase.from("matchups")
      .select(`*, round:round_id(round_number, round_name), team1:team1_id(id,name,seed), team2:team2_id(id,name,seed), winner:winner_team_id(id,name)`)
      .eq("tournament_id", selectedT.id)
      .order("position")
      .then(({ data }) => { setMatchups(data || []); setLoadingMatchups(false); });
  }, [selectedT]);

  const parsePDF = async () => {
    console.log("API KEY:", import.meta.env.VITE_ANTHROPIC_API_KEY);
    if (!file) return;
    setParsing(true); setParsed(null);
    const base64 = await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result.split(",")[1]);
      r.onerror = () => rej();
      r.readAsDataURL(file);
    });
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },

        body: JSON.stringify({
          model: "claude-sonnet-4-20250514", max_tokens: 4000,
          system: CLAUDE_SYSTEM_PROMPT,
          messages: [{ role: "user", content: [
            { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64 } },
            { type: "text", text: "Parse this tournament bracket PDF and return the structured JSON." }
          ]}]
        })
      });
      const data = await response.json();
        console.log("Raw API response:", data);
        const text = data.content.map(b => b.text || "").join("").replace(/```json|```/g, "").trim();
        console.log("Parsed text:", text);
        setParsed(JSON.parse(text));
    } catch (e) {
      showToast("Parse failed: " + e.message, "error");
    } finally {
      setParsing(false);
    }
  };

  const pushToSupabase = async () => {
    if (!parsed) return;
    setPushing(true);
    try {
      const { data: t, error: te } = await supabase.from("tournaments").insert({
        name: parsed.tournament.name,
        conference: parsed.tournament.conference,
        year: parsed.tournament.year,
        location: parsed.tournament.location,
        dates: parsed.tournament.dates,
        total_teams: parsed.total_teams,
        created_by: profile.id,
        raw_parsed: parsed,
      }).select().single();
      if (te) throw te;

      for (const round of parsed.rounds) {
        const { data: r, error: re } = await supabase.from("rounds").insert({
          tournament_id: t.id,
          round_number: round.round_number,
          round_name: round.round_name,
        }).select().single();
        if (re) throw re;

        const teamNames = new Set();
        round.matchups.forEach(m => {
          if (m.team1?.name && m.team1.name !== "TBD") teamNames.add(JSON.stringify({ name: m.team1.name, seed: m.team1.seed || null }));
          if (m.team2?.name && m.team2.name !== "TBD") teamNames.add(JSON.stringify({ name: m.team2.name, seed: m.team2.seed || null }));
        });

        const teamInserts = [...teamNames].map(s => ({ tournament_id: t.id, ...JSON.parse(s) }));
        if (teamInserts.length > 0) {
          await supabase.from("teams").upsert(teamInserts, { onConflict: "tournament_id,name", ignoreDuplicates: true });
        }

        const { data: allTeams } = await supabase.from("teams").select("id,name").eq("tournament_id", t.id);
        const teamMap = Object.fromEntries((allTeams || []).map(t => [t.name, t.id]));

        const matchupInserts = round.matchups.map((m, idx) => ({
          tournament_id: t.id,
          round_id: r.id,
          position: idx + 1,
          team1_id: (m.team1?.name && m.team1.name !== "TBD") ? teamMap[m.team1.name] : null,
          team2_id: (m.team2?.name && m.team2.name !== "TBD") ? teamMap[m.team2.name] : null,
          is_bye: m.is_bye || false,
          scheduled_date: null,
        }));
        const { error: me } = await supabase.from("matchups").insert(matchupInserts);
        if (me) { console.error("Matchup insert error:", me); throw me; }
      }
      showToast(`"${parsed.tournament.name}" created successfully!`);
      setParsed(null); setFile(null);
      const { data } = await supabase.from("tournaments").select("*").order("created_at", { ascending: false });
      setTournaments(data || []);
    } catch (e) {
      showToast("Push failed: " + e.message, "error");
    } finally {
      setPushing(false);
    }
  };

  const setWinner = async (matchupId, teamId) => {
    const { error } = await supabase.from("matchups").update({ winner_team_id: teamId }).eq("id", matchupId);
    if (error) showToast("Failed: " + error.message, "error");
    else {
      showToast("Result saved — picks auto-graded!");
      setMatchups(prev => prev.map(m => m.id === matchupId ? { ...m, winner: { id: teamId } } : m));
    }
  };

  const toggleLock = async (t) => {
    const { error } = await supabase.from("tournaments").update({ picks_locked: !t.picks_locked }).eq("id", t.id);
    if (!error) {
      setTournaments(prev => prev.map(x => x.id === t.id ? { ...x, picks_locked: !x.picks_locked } : x));
      if (selectedT?.id === t.id) setSelectedT(prev => ({ ...prev, picks_locked: !prev.picks_locked }));
      showToast(`Picks ${!t.picks_locked ? "locked" : "unlocked"}!`);
    }
  };

  return (
    <div style={{ maxWidth: "760px", margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "28px" }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: C.textMuted, cursor: "pointer", fontSize: "20px" }}>‹</button>
        <div style={{ fontWeight: 700, fontSize: "20px" }}>Admin Panel</div>
      </div>

      <div style={{ display: "flex", gap: "4px", marginBottom: "24px" }}>
        {[["create", "Create Tournament"], ["results", "Enter Results"]].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} style={{
            padding: "8px 18px", background: tab === key ? C.accentDark : "transparent",
            border: `1px solid ${tab === key ? C.accent : C.border}`, borderRadius: "6px",
            color: tab === key ? "#fff" : C.textMuted, cursor: "pointer",
            fontFamily: "'DM Mono', monospace", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase",
          }}>
            {label}
          </button>
        ))}
      </div>

      {tab === "create" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <Card>
            <div style={{ fontWeight: 600, marginBottom: "16px" }}>Upload Bracket PDF</div>
            <div onClick={() => fileRef.current.click()} style={{
              border: `2px dashed ${file ? C.success : C.border}`, borderRadius: "10px",
              padding: "32px", textAlign: "center", cursor: "pointer",
              background: file ? "rgba(34,197,94,0.05)" : "transparent", transition: "all 0.15s",
            }}>
              <input ref={fileRef} type="file" accept=".pdf" style={{ display: "none" }}
                onChange={e => e.target.files[0] && setFile(e.target.files[0])} />
              <div style={{ fontSize: "28px", marginBottom: "8px" }}>{file ? "✅" : "📄"}</div>
              <div style={{ fontSize: "14px", color: file ? C.success : C.textMuted }}>
                {file ? file.name : "Click to upload bracket PDF"}
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
              <Button onClick={parsePDF} disabled={!file || parsing}>
                {parsing ? <><Spinner size={12} color="#fff" /> Parsing...</> : "Parse PDF"}
              </Button>
              {file && <Button onClick={() => { setFile(null); setParsed(null); }} variant="ghost">Clear</Button>}
            </div>
          </Card>

          {parsed && (
            <Card>
              <div style={{ fontWeight: 600, marginBottom: "4px" }}>{parsed.tournament.name}</div>
              <div style={{ fontSize: "12px", color: C.textMuted, fontFamily: "'DM Mono', monospace", marginBottom: "16px" }}>
                {parsed.tournament.conference} · {parsed.total_teams} teams · {parsed.rounds.length} rounds
              </div>
              {parsed.notes && (
                <div style={{ marginBottom: "14px", padding: "10px 14px", background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)", borderRadius: "6px", fontSize: "12px", color: "#fbbf24" }}>
                  ⚠ {parsed.notes}
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px", maxHeight: "240px", overflowY: "auto" }}>
                {parsed.rounds.map(r => (
                  <div key={r.round_number}>
                    <div style={{ fontSize: "10px", color: C.textMuted, fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "4px" }}>{r.round_name}</div>
                    {r.matchups.map(m => (
                      <div key={m.matchup_id} style={{ fontSize: "13px", color: C.textMuted, padding: "3px 0", borderBottom: `1px solid ${C.border}` }}>
                        {m.is_bye
                          ? <span><span style={{ color: C.text }}>{m.team1?.name}</span> — BYE</span>
                          : <span><span style={{ color: C.text }}>{m.team1?.seed ? `#${m.team1.seed} ` : ""}{m.team1?.name}</span> vs <span style={{ color: C.text }}>{m.team2?.seed ? `#${m.team2.seed} ` : ""}{m.team2?.name}</span></span>
                        }
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <Button onClick={pushToSupabase} disabled={pushing}>
                {pushing ? <><Spinner size={12} color="#fff" /> Saving...</> : "✓ Confirm & Save Tournament"}
              </Button>
            </Card>
          )}
        </div>
      )}

      {tab === "results" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <Card>
            <div style={{ fontWeight: 600, marginBottom: "12px" }}>Select Tournament</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {tournaments.map(t => (
                <div key={t.id} style={{
                  padding: "12px 16px", borderRadius: "8px", cursor: "pointer",
                  background: selectedT?.id === t.id ? "rgba(29,78,216,0.12)" : C.surfaceHigh,
                  border: `1px solid ${selectedT?.id === t.id ? C.accentDark : C.border}`,
                  display: "flex", alignItems: "center", gap: "12px",
                }} onClick={() => setSelectedT(t)}>
                  <div style={{ flex: 1, fontSize: "14px", fontWeight: 500 }}>{t.name}</div>
                  <Button onClick={e => { e.stopPropagation(); toggleLock(t); }} variant={t.picks_locked ? "success" : "danger"} size="sm">
                    {t.picks_locked ? "🔓 Unlock" : "🔒 Lock"}
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          {selectedT && (
            <Card>
              <div style={{ fontWeight: 600, marginBottom: "16px" }}>Enter Results — {selectedT.name}</div>
              {loadingMatchups ? <Spinner /> : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {matchups.filter(m => !m.is_bye).map(m => (
                    <div key={m.id} style={{
                      padding: "12px 14px", background: C.surfaceHigh,
                      border: `1px solid ${C.border}`, borderRadius: "8px",
                    }}>
                      <div style={{ fontSize: "10px", color: C.textMuted, fontFamily: "'DM Mono', monospace", marginBottom: "8px", letterSpacing: "0.1em" }}>
                        {m.round?.round_name} · Game {m.position}
                      </div>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                        {[m.team1, m.team2].filter(Boolean).map(team => {
                          const isWinner = m.winner?.id === team.id;
                          return (
                            <button key={team.id} onClick={() => setWinner(m.id, team.id)} style={{
                              padding: "7px 14px", borderRadius: "6px", cursor: "pointer",
                              background: isWinner ? C.correctBg : "transparent",
                              border: `1px solid ${isWinner ? C.correct : C.border}`,
                              color: isWinner ? "#4ade80" : C.text,
                              fontSize: "13px", fontWeight: isWinner ? 600 : 400, transition: "all 0.15s",
                            }}>
                              {team.seed ? `#${team.seed} ` : ""}{team.name} {isWinner && "✓"}
                            </button>
                          );
                        })}
                        {m.winner?.id && (
                          <button onClick={() => setWinner(m.id, null)} style={{
                            padding: "7px 10px", borderRadius: "6px", cursor: "pointer",
                            background: "transparent", border: `1px solid ${C.border}`,
                            color: C.dim, fontSize: "11px", fontFamily: "'DM Mono', monospace",
                          }}>Clear</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onDone={() => setToast(null)} />}
    </div>
  );
}

// ─── APP SHELL ────────────────────────────────────────────────────────────────
const SCREENS = { auth: "auth", tournaments: "tournaments", bracket: "bracket", leaderboard: "leaderboard", admin: "admin" };

export default function App() {
  const [profile, setProfile] = useState(null);
  const [screen, setScreen] = useState(SCREENS.auth);
  const [selectedTournament, setSelectedTournament] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const loadProfile = async (userId) => {
    for (let i = 0; i < 3; i++) {
      const { data } = await supabase.from("profiles").select("*").eq("id", userId).single();
      if (data) {
        setProfile(data);
        setScreen(SCREENS.tournaments);
        setAuthLoading(false);
        return;
      }
      await new Promise(r => setTimeout(r, 800));
    }
    await supabase.auth.signOut();
    setAuthLoading(false);
  };

  useEffect(() => {
    if (window.location.hash.includes("error")) {
      window.history.replaceState(null, "", window.location.pathname);
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) loadProfile(session.user.id);
      else setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") {
        setProfile(null);
        setScreen(SCREENS.auth);
        setAuthLoading(false);
      } else if (session && (event === "SIGNED_IN" || event === "TOKEN_REFRESHED")) {
        loadProfile(session.user.id);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const selectTournament = (t) => { setSelectedTournament(t); setScreen(SCREENS.bracket); };
  const signOut = () => supabase.auth.signOut();

  if (authLoading) return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Spinner size={36} />
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text }}>
      <style>{`
        ${fonts}
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${C.bg}; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateX(-50%) translateY(8px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
        input::placeholder { color: ${C.dim}; }
        input:focus { border-color: ${C.accent} !important; }
        ::-webkit-scrollbar { height: 5px; width: 5px; }
        ::-webkit-scrollbar-track { background: ${C.bg}; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 3px; }
      `}</style>

      {screen !== SCREENS.auth && profile && (
        <div style={{
          borderBottom: `1px solid ${C.border}`, padding: "12px 28px",
          display: "flex", alignItems: "center", gap: "12px",
          position: "sticky", top: 0, zIndex: 10,
          background: "rgba(8,15,28,0.96)", backdropFilter: "blur(8px)",
        }}>
          <div style={{ fontWeight: 800, fontSize: "17px", letterSpacing: "-0.01em", cursor: "pointer" }}
            onClick={() => setScreen(SCREENS.tournaments)}>
            Bracket<span style={{ color: C.accent }}>.</span>
          </div>

          {selectedTournament && [SCREENS.bracket, SCREENS.leaderboard].includes(screen) && (
            <div style={{ display: "flex", gap: "4px", marginLeft: "16px" }}>
              {[["bracket", "Bracket"], ["leaderboard", "Leaderboard"]].map(([s, label]) => (
                <button key={s} onClick={() => setScreen(s)} style={{
                  padding: "5px 12px", borderRadius: "6px", cursor: "pointer",
                  background: screen === s ? C.accentDark : "transparent",
                  border: `1px solid ${screen === s ? C.accent : "transparent"}`,
                  color: screen === s ? "#fff" : C.textMuted,
                  fontFamily: "'DM Mono', monospace", fontSize: "11px", letterSpacing: "0.06em", textTransform: "uppercase",
                }}>{label}</button>
              ))}
            </div>
          )}

          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "12px", color: C.textMuted, fontFamily: "'DM Mono', monospace" }}>{profile.display_name}</span>
            <Button onClick={signOut} variant="ghost" size="sm">Sign Out</Button>
          </div>
        </div>
      )}

      {screen === SCREENS.auth && <AuthScreen onAuth={() => {}} />}
      {screen === SCREENS.tournaments && profile && (
        <TournamentList profile={profile} onSelect={selectTournament} onAdmin={() => setScreen(SCREENS.admin)} />
      )}
      {screen === SCREENS.bracket && selectedTournament && profile && (
        <BracketScreen tournament={selectedTournament} profile={profile} onBack={() => setScreen(SCREENS.tournaments)} />
      )}
      {screen === SCREENS.leaderboard && selectedTournament && profile && (
        <LeaderboardScreen tournament={selectedTournament} profile={profile} onBack={() => setScreen(SCREENS.bracket)} />
      )}
      {screen === SCREENS.admin && profile?.role === "admin" && (
        <AdminPanel profile={profile} onBack={() => setScreen(SCREENS.tournaments)} />
      )}
    </div>
  );
}