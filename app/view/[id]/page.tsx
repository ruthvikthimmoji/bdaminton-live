"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import QRCode from "qrcode";

export default function ViewMatch() {
  const { id } = useParams();
  const [match, setMatch] = useState<any>(null);
  const [qr, setQr] = useState("");

  // ---------------- FETCH MATCH ----------------
  const fetchMatch = async () => {
    const { data } = await supabase
      .from("matches")
      .select("*")
      .eq("id", id)
      .single();

    if (data) setMatch(data);
  };

  // ---------------- REALTIME SUBSCRIPTION ----------------
  useEffect(() => {
    if (!id) return;

    fetchMatch();

    const channel = supabase
      .channel("live-match")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "matches",
          filter: `id=eq.${id}`,
        },
        (payload) => {
          setMatch(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  // ---------------- QR CODE ----------------
  useEffect(() => {
    if (!id) return;
    QRCode.toDataURL(`${window.location.origin}/view/${id}`).then(setQr);
  }, [id]);

  if (!match) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading match...</p>
      </div>
    );
  }

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center gap-6"
      style={{ background: "var(--background)", color: "var(--text)" }}
    >
      <h1 className="text-3xl font-bold">
        {match.team_a_name} vs {match.team_b_name}
      </h1>

      <div className="flex gap-16 text-center">
        <div>
          <p className="text-xl">{match.team_a_name}</p>
          <p className="text-6xl">{match.score_a}</p>
        </div>

        <div>
          <p className="text-xl">{match.team_b_name}</p>
          <p className="text-6xl">{match.score_b}</p>
        </div>
      </div>

      {match.winner && (
        <h2 className="text-3xl font-bold mt-4">
          🏆 {match.winner === "A" ? match.team_a_name : match.team_b_name}
        </h2>
      )}

      <div className="flex flex-col items-center gap-2 mt-6">
        <img src={qr} className="w-40" />
        <p className="text-sm opacity-70">Scan to watch live</p>
      </div>
    </main>
  );
}
