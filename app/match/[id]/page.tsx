"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import confetti from "canvas-confetti";

export default function MatchPage() {
  const { id } = useParams();
  const router = useRouter();

  const [match, setMatch] = useState<any>(null);
  const [previousMatches, setPreviousMatches] = useState<any[]>([]);
  const [nextTeamA, setNextTeamA] = useState("");
  const [nextTeamB, setNextTeamB] = useState("");
  const [showNextMatchForm, setShowNextMatchForm] = useState(false);

  const confettiPlayed = useRef(false);

  // ---------------- FETCH MATCH ----------------
  const fetchMatch = async () => {
    const { data } = await supabase
      .from("matches")
      .select("*")
      .eq("id", id)
      .single();

    if (!data) return;

    if (!data.match_group_id) {
      const gid = crypto.randomUUID();
      await supabase.from("matches").update({ match_group_id: gid }).eq("id", id);
      data.match_group_id = gid;
    }

    setMatch(data);
  };

  const fetchPreviousMatches = async (groupId: string) => {
    const { data } = await supabase
      .from("matches")
      .select("*")
      .eq("match_group_id", groupId)
      .neq("id", id)
      .eq("status", "ended")
      .order("created_at");

    setPreviousMatches(data || []);
  };

  useEffect(() => {
    fetchMatch();
    const i = setInterval(fetchMatch, 800);
    return () => clearInterval(i);
  }, [id]);

  useEffect(() => {
    if (match?.match_group_id) fetchPreviousMatches(match.match_group_id);
  }, [match?.match_group_id]);

  useEffect(() => {
    if (match?.winner && !confettiPlayed.current) {
      confettiPlayed.current = true;
      confetti({ particleCount: 180, spread: 90 });
      setShowNextMatchForm(true);
    }
  }, [match?.winner]);

  // ---------------- SCORE ----------------
  const updateScore = async (side: "a" | "b") => {
    if (!match || match.winner) return;

    const newA = side === "a" ? match.score_a + 1 : match.score_a;
    const newB = side === "b" ? match.score_b + 1 : match.score_b;

    const winner =
      newA >= 21 && newA - newB >= 2
        ? "A"
        : newB >= 21 && newB - newA >= 2
        ? "B"
        : null;

    await supabase.from("matches").update({
      score_a: newA,
      score_b: newB,
      winner,
      status: winner ? "ended" : "live",
      last_action: {
        prevA: match.score_a,
        prevB: match.score_b,
      },
    }).eq("id", id);
  };

  const undoPoint = async () => {
    if (!match?.last_action) return;

    await supabase.from("matches").update({
      score_a: match.last_action.prevA,
      score_b: match.last_action.prevB,
      winner: null,
      status: "live",
      last_action: null,
    }).eq("id", id);
  };

  // ---------------- SHARE ----------------
  const shareMatch = async () => {
    const url = `${window.location.origin}/view/${id}`;

    const text = match?.winner
      ? `🏆 Match Result:\n${match.team_a_name} ${match.score_a} - ${match.score_b} ${match.team_b_name}`
      : `🔴 Live Match in progress`;

    if (navigator.share) {
      await navigator.share({
        title: "Badminton Match",
        text,
        url,
      });
    } else {
      await navigator.clipboard.writeText(url);
      alert("Match link copied!");
    }
  };

  // ---------------- NEXT MATCH ----------------
  const startNextMatch = async () => {
    if (!nextTeamA || !nextTeamB) return;

    const { data } = await supabase
      .from("matches")
      .insert({
        team_a_name: nextTeamA,
        team_b_name: nextTeamB,
        match_group_id: match.match_group_id,
        score_a: 0,
        score_b: 0,
        status: "live",
      })
      .select()
      .single();

    if (data) router.push(`/match/${data.id}`);
  };

  // ---------------- STANDINGS ----------------
  const standings = () => {
    const table: any = {};

    previousMatches.forEach((m) => {
      [m.team_a_name, m.team_b_name].forEach((t) => {
        if (!table[t]) table[t] = { team: t, played: 0, wins: 0 };
      });

      table[m.team_a_name].played++;
      table[m.team_b_name].played++;

      if (m.winner === "A") table[m.team_a_name].wins++;
      if (m.winner === "B") table[m.team_b_name].wins++;
    });

    return Object.values(table);
  };

  if (!match) return <p className="p-6">Loading...</p>;

  const winnerName =
    match.winner === "A" ? match.team_a_name : match.team_b_name;

  return (
    <main
      className="min-h-screen flex flex-col items-center gap-8 px-6 py-10"
      style={{ background: "var(--background)", color: "var(--text)" }}
    >
      <h1 className="text-3xl font-bold" style={{ color: "var(--primary)" }}>
        {match.team_a_name} vs {match.team_b_name}
      </h1>

      {/* SCORE */}
      <div className="flex gap-16">
        {[
          ["a", match.team_a_name, match.score_a],
          ["b", match.team_b_name, match.score_b],
        ].map(([side, name, score]: any) => (
          <div key={side} className="text-center">
            <p className="text-xl">{name}</p>
            <p className="text-6xl font-bold">{score}</p>
            <button
              onClick={() => updateScore(side)}
              className="px-6 py-2 rounded-full"
              style={{ background: "var(--primary)", color: "#fff" }}
            >
              +1
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={undoPoint}
        disabled={!match.last_action}
        className="px-4 py-2 rounded-lg"
        style={{
          background: "var(--secondary)",
          opacity: match.last_action ? 1 : 0.5,
        }}
      >
        Undo
      </button>

      <button
        onClick={shareMatch}
        className="px-5 py-2 rounded-lg"
        style={{ background: "var(--accent)", color: "#fff" }}
      >
        🔗 Share Match
      </button>

      {match.winner && (
        <>
          <h2 className="text-3xl font-bold">🏆 {winnerName} Wins!</h2>

          <button
            onClick={shareMatch}
            className="px-5 py-2 rounded-lg"
            style={{ background: "var(--accent)", color: "#fff" }}
          >
            📤 Share Match Result
          </button>
        </>
      )}

      {showNextMatchForm && (
        <div className="w-full max-w-sm flex flex-col gap-3">
          <h3 className="font-semibold">Next Match</h3>

          <input
            placeholder="Team A"
            value={nextTeamA}
            onChange={(e) => setNextTeamA(e.target.value)}
            className="px-4 py-2 rounded border"
          />

          <input
            placeholder="Team B"
            value={nextTeamB}
            onChange={(e) => setNextTeamB(e.target.value)}
            className="px-4 py-2 rounded border"
          />

          <button
            onClick={startNextMatch}
            className="py-3 rounded-lg"
            style={{ background: "var(--primary)", color: "#fff" }}
          >
            Start Next Match
          </button>
        </div>
      )}

      {previousMatches.length > 0 && (
        <>
          <div className="w-full max-w-md">
            <h3 className="font-semibold mb-2">🏆 Tournament</h3>
            {previousMatches.map((m, i) => (
              <div
                key={m.id}
                className="flex justify-between p-3 rounded mb-2"
                style={{ background: "var(--secondary)" }}
              >
                <span>Match {i + 1}</span>
                <span>
                  {m.team_a_name} {m.score_a} – {m.score_b} {m.team_b_name}
                </span>
              </div>
            ))}
          </div>

          <div className="w-full max-w-md">
            <h3 className="font-semibold mb-2">📊 Standings</h3>
            {standings().map((t: any) => (
              <div
                key={t.team}
                className="flex justify-between p-3 mb-2 rounded"
                style={{ background: "var(--secondary)" }}
              >
                <span>{t.team}</span>
                <span>{t.wins}W / {t.played}P</span>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
