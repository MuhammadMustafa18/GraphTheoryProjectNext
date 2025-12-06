"use client";

import React, { useState } from "react";

export type RelationshipType =
  | "met"
  | "appointed"
  | "criticized"
  | "partnered"
  | "member_of"
  | "funded_by"
  | "related_to";

export interface RelationshipPayload {
  sourceName: string; // Actor A
  sourceRole?: string; // optional title/role
  targetName: string; // Actor B
  targetRole?: string;
  type: RelationshipType;
  date?: string; // ISO date string: "2024-11-01"
  description?: string;
  sourceUrl?: string; // optional source or note
}

const RELATIONSHIP_TYPES: RelationshipType[] = [
  "met",
  "appointed",
  "criticized",
  "partnered",
  "member_of",
  "funded_by",
  "related_to",
];

export default function RelationshipForm() {
  const [payload, setPayload] = useState<RelationshipPayload>({
    sourceName: "",
    sourceRole: "",
    targetName: "",
    targetRole: "",
    type: "met",
    date: "",
    description: "",
    sourceUrl: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof RelationshipPayload>(
    key: K,
    value: RelationshipPayload[K]
  ) {
    setPayload((p) => ({ ...p, [key]: value }));
  }

  function validate(): string | null {
    if (!payload.sourceName.trim()) return "Actor 1 (source) is required.";
    if (!payload.targetName.trim()) return "Actor 2 (target) is required.";
    if (!payload.type) return "Relationship type is required.";
    // optional: prevent identical actors
    // if (payload.sourceName.trim().toLowerCase() === payload.targetName.trim().toLowerCase())
    //   return "Source and target cannot be the same person.";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);

    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    setLoading(true);
    try {
        // app router so app se start
      const res = await fetch("/api/add-relationship", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `HTTP ${res.status}`);
      }

      const data = (await res.json()) as {
        success: boolean;
        id?: string;
        message?: string;
      };
      console.log(JSON.stringify(payload));
      setMessage(data.message ?? "Relationship added.");
      // clear only some fields to speed next entry
      setPayload((p) => ({ ...p, description: "", sourceUrl: "", date: "" }));
    } catch (err: any) {
      console.error(err);
      setError(err?.message ?? "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl p-4 border rounded-md">
      <h3 className="text-lg font-semibold mb-3">Add Relationship (manual)</h3>

      <label className="block mb-2">
        <div className="text-sm">Actor 1 (Source)</div>
        <input
          value={payload.sourceName}
          onChange={(e) => update("sourceName", e.target.value)}
          placeholder="Full name, e.g. Asad Ali"
          className="w-full border px-2 py-1 rounded"
        />
      </label>

      <label className="block mb-2">
        <div className="text-sm">Actor 1 role (optional)</div>
        <input
          value={payload.sourceRole}
          onChange={(e) => update("sourceRole", e.target.value)}
          placeholder="Prime Minister, CEO, etc."
          className="w-full border px-2 py-1 rounded"
        />
      </label>

      <label className="block mb-2">
        <div className="text-sm">Relationship</div>
        <select
          value={payload.type}
          onChange={(e) => update("type", e.target.value as RelationshipType)}
          className="w-full border px-2 py-1 rounded"
        >
          {RELATIONSHIP_TYPES.map((t) => (
            <option key={t} value={t}>
              {t.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </label>

      <label className="block mb-2">
        <div className="text-sm">Actor 2 (Target)</div>
        <input
          value={payload.targetName}
          onChange={(e) => update("targetName", e.target.value)}
          placeholder="Full name"
          className="w-full border px-2 py-1 rounded"
        />
      </label>

      <label className="block mb-2">
        <div className="text-sm">Actor 2 role (optional)</div>
        <input
          value={payload.targetRole}
          onChange={(e) => update("targetRole", e.target.value)}
          placeholder="Minister, Founder, etc."
          className="w-full border px-2 py-1 rounded"
        />
      </label>

      <label className="block mb-2">
        <div className="text-sm">Date (optional)</div>
        <input
          type="date"
          value={payload.date ?? ""}
          onChange={(e) => update("date", e.target.value)}
          className="w-full border px-2 py-1 rounded"
        />
      </label>

      <label className="block mb-2">
        <div className="text-sm">Description / Note (optional)</div>
        <textarea
          value={payload.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="A short note about the relationship"
          className="w-full border px-2 py-1 rounded"
        />
      </label>

      <label className="block mb-4">
        <div className="text-sm">Source URL or reference (optional)</div>
        <input
          value={payload.sourceUrl}
          onChange={(e) => update("sourceUrl", e.target.value)}
          placeholder="https://"
          className="w-full border px-2 py-1 rounded"
        />
      </label>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60"
        >
          {loading ? "Saving..." : "Add Relationship"}
        </button>

        <button
          type="button"
          onClick={() =>
            setPayload({
              sourceName: "",
              sourceRole: "",
              targetName: "",
              targetRole: "",
              type: "met",
              date: "",
              description: "",
              sourceUrl: "",
            })
          }
          className="px-3 py-2 border rounded"
        >
          Reset
        </button>

        {message && <div className="text-green-600">{message}</div>}
        {error && <div className="text-red-600">{error}</div>}
      </div>
    </form>
  );
}
