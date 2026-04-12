"use client";

import React from "react";
import Link from "next/link";
import { Activity } from "lucide-react";

export default function Navbar() {
  return (
    <nav style={{
      position: "sticky",
      top: 0,
      zIndex: 100,
      background: "var(--bg-glass)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderBottom: "1px solid var(--border)",
      padding: "16px 24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    }}>
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: "12px", textDecoration: "none" }}>
        <Activity size={28} color="var(--accent-primary)" />
        <div>
          <div style={{
            fontSize: "1.2rem",
            fontWeight: 800,
            background: "var(--accent-gradient)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}>VaultCast</div>
          <div style={{
            fontSize: "0.7rem",
            color: "var(--text-tertiary)",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}>AI Predictive Forecasting Studio</div>
        </div>
      </Link>
      <div style={{ display: "flex", gap: "24px", alignItems: "center", paddingRight: "16px" }}>
        {[
          { label: "Features", href: "/features" },
          { label: "Workflow", href: "/workflow" },
          { label: "Upload", href: "/" }
        ].map((item) => (
          <Link key={item.label} href={item.href} style={{
            fontSize: "0.85rem",
            fontWeight: 500,
            color: "var(--text-secondary)",
            transition: "color var(--transition-fast)",
            textDecoration: "none"
          }}>
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
