"use client";

import Link from "next/link";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <main
      className="h-screen w-full flex flex-col items-center justify-center gap-12 px-6 text-center"
      style={{ backgroundColor: "var(--background)", color: "var(--text)" }}
    >
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1
          className="text-5xl md:text-6xl font-bold mb-4"
          style={{ color: "var(--primary)" }}
        >
          🏸 Live Badminton Score
        </h1>
        <p style={{ color: "var(--text)" }} className="text-lg md:text-xl max-w-xl mx-auto">
          Track your badminton matches in real time. Share live scores with friends, clubs, or tournaments — simple, fast, and distraction-free.
        </p>
      </motion.div>

      {/* Call to Action */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.6 }}
      >
        <Link
          href="/create"
          style={{ backgroundColor: "var(--primary)", color: "var(--text)" }}
          className="px-8 py-4 rounded-lg shadow-lg transition-all duration-300 hover:opacity-90"
        >
          Start New Match
        </Link>
      </motion.div>

      {/* Features Section */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl"
      >
        {[
          { title: "Real-Time Scores", desc: "Update match points instantly, no refresh required." },
          { title: "Share Live", desc: "Anyone can view your match via a public link." },
          { title: "Easy & Fast", desc: "Tap to score, undo mistakes, and focus on the game." },
        ].map((feature, idx) => (
          <div
            key={idx}
            className="p-6 rounded-xl shadow-md transition hover:shadow-xl"
            style={{ backgroundColor: "var(--background)", color: "var(--text)" }}
          >
            <h3 style={{ color: "var(--primary)" }} className="font-semibold text-xl mb-2">
              {feature.title}
            </h3>
            <p style={{ color: "var(--text)" }}>{feature.desc}</p>
          </div>
        ))}
      </motion.div>
    </main>
  );
}
