"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function History() {
  const [matches, setMatches] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from("matches")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => setMatches(data || []));
  }, []);

  return (
    <main className="min-h-screen p-6">
      <h1 className="text-3xl font-bold mb-6">📜 Match History</h1>

      {matches.map((m) => (
        <Link
          key={m.id}
          href={`/view/${m.id}`}
          className="block p-4 rounded mb-3"
          style={{ background: "var(--secondary)" }}
        >
          <p>
            {m.team_a_name} {m.score_a} – {m.score_b} {m.team_b_name}
          </p>
        </Link>
      ))}
    </main>
  );
}
