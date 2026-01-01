"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function CreateMatch() {
  const router = useRouter();

  const [mode, setMode] = useState<"single" | "group">("single");
  const [teamA, setTeamA] = useState("");
  const [teamB, setTeamB] = useState("");

  const createMatch = async () => {
    if (!teamA || !teamB) return;

    const matchGroupId = mode === "group" ? crypto.randomUUID() : null;

    const { data } = await supabase
      .from("matches")
      .insert({
        team_a_name: teamA,
        team_b_name: teamB,
        match_group_id: matchGroupId,
        score_a: 0,
        score_b: 0,
        status: "live",
      })
      .select()
      .single();

    if (data) router.push(`/match/${data.id}`);
  };

  return (
    <main
      className="min-h-screen flex flex-col justify-center items-center gap-6 px-6"
      style={{ background: "var(--background)", color: "var(--text)" }}
    >
      <h1 className="text-3xl font-bold" style={{ color: "var(--primary)" }}>
        Create Match
      </h1>

      {/* MODE */}
      <div className="flex gap-4">
        {["single", "group"].map((type) => (
          <button
            key={type}
            onClick={() => setMode(type as any)}
            className="px-4 py-2 rounded-lg"
            style={{
              background:
                mode === type ? "var(--accent)" : "var(--secondary)",
              color: mode === type ? "#fff" : "var(--text)",
            }}
          >
            {type === "single" ? "Single Match" : "Group Match"}
          </button>
        ))}
      </div>

      <input
        placeholder="Team A"
        className="px-4 py-2 rounded border w-full max-w-sm"
        value={teamA}
        onChange={(e) => setTeamA(e.target.value)}
      />

      <input
        placeholder="Team B"
        className="px-4 py-2 rounded border w-full max-w-sm"
        value={teamB}
        onChange={(e) => setTeamB(e.target.value)}
      />

      <button
        onClick={createMatch}
        className="px-6 py-3 rounded-lg"
        style={{ background: "var(--primary)", color: "var(--background)" }}
      >
        Start Match
      </button>
    </main>
  );
}
