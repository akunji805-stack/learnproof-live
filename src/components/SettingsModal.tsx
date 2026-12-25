"use client";

import React from "react";
import { AIProviderSettings } from "@/lib/types";
import { KeyRound, Sparkles, X } from "lucide-react";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AIProviderSettings;
  onSave: (next: AIProviderSettings) => void;
}

export function SettingsModal({
  open,
  onClose,
  settings,
  onSave,
}: SettingsModalProps) {
  const [provider, setProvider] = React.useState<AIProviderSettings["provider"]>(
    settings.provider
  );
  const [apiKey, setApiKey] = React.useState(settings.apiKey ?? "");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-cyan-400" />
            <h2 className="text-base font-semibold text-slate-100">
              AI Examiner Engine Settings
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-xs text-slate-400">
          Works out-of-the-box with our built-in Smart Socratic Demo Engine, or
          connect Gemini / OpenAI / Anthropic for live LLM cross-examination.
        </p>

        <div className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Provider Mode
            </label>
            <select
              value={provider}
              onChange={(e) =>
                setProvider(e.target.value as AIProviderSettings["provider"])
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
            >
              <option value="auto">
                Auto (Env Key if present, else Smart Demo)
              </option>
              <option value="gemini">Google Gemini (gemini-2.5-flash)</option>
              <option value="openai">OpenAI (gpt-4o-mini)</option>
              <option value="anthropic">Anthropic (claude-3.5-haiku)</option>
              <option value="demo">Smart Socratic Demo Engine (Offline)</option>
            </select>
          </div>

          {provider !== "demo" && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                API Key (Optional — kept in browser session only)
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Paste Gemini / OpenAI (sk-...) / Anthropic (sk-ant-...) key"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400">
            <Sparkles className="h-3.5 w-3.5" />
            Automatic fallback if key is omitted
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onSave({ provider, apiKey: apiKey.trim() || undefined });
                onClose();
              }}
              className="rounded-xl bg-cyan-500 px-4 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              Save Engine
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
