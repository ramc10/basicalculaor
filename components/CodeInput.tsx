"use client";

import { useRef, useState } from "react";

export function CodeInput({
  onComplete,
  shake,
}: {
  onComplete: (code: string) => void;
  shake?: boolean;
}) {
  const [values, setValues] = useState(["", "", "", ""]);
  const refs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  function setAt(i: number, v: string) {
    const next = [...values];
    next[i] = v;
    setValues(next);
    if (next.every((c) => c)) onComplete(next.join(""));
  }

  function handleChange(i: number, raw: string) {
    const char = raw.replace(/[^a-zA-Z0-9]/g, "").slice(-1).toUpperCase();
    setAt(i, char);
    if (char && i < 3) refs[i + 1].current?.focus();
  }

  function handleKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !values[i] && i > 0) {
      refs[i - 1].current?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const text = e.clipboardData
      .getData("text")
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 4)
      .toUpperCase();
    const next = ["", "", "", ""];
    for (let i = 0; i < text.length; i++) next[i] = text[i];
    setValues(next);
    if (text.length === 4) onComplete(text);
    else refs[Math.min(text.length, 3)].current?.focus();
  }

  return (
    <div className={`flex gap-3 ${shake ? "animate-shake" : ""}`}>
      {values.map((v, i) => (
        <input
          key={i}
          ref={refs[i]}
          value={v}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          maxLength={1}
          inputMode="text"
          autoCapitalize="characters"
          className="glass h-16 w-14 rounded-card text-center font-display text-3xl uppercase tracking-widest text-ink outline-none focus:border-accent"
        />
      ))}
    </div>
  );
}
