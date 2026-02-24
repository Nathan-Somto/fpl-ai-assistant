"use client";

import { useState, useCallback } from "react";
import {
  AnthropicModel,
  ThemeId,
  DEFAULT_ASSISTANT_NAME,
  DEFAULT_MODEL,
  DEFAULT_THEME,
  LS_API_KEY,
  LS_THEME,
  LS_MODEL,
  LS_ASSISTANT_NAME,
} from "@/types/settings";
import { dispatchThemeChange } from "@/components/providers/ThemeProvider";

function obfuscate(text: string): string {
//TODO: remove hard coded key and use from env variable
  const key = "fpl_ai_2025";
  let result = "";
  for (let i = 0; i < text.length; i++) {
    result += String.fromCharCode(
      text.charCodeAt(i) ^ key.charCodeAt(i % key.length)
    );
  }
  return btoa(result);
}

function deobfuscate(encoded: string): string {
  try {
    const key = "fpl_ai_2025";
    const text = atob(encoded);
    let result = "";
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(
        text.charCodeAt(i) ^ key.charCodeAt(i % key.length)
      );
    }
    return result;
  } catch {
    return "";
  }
}

function readLS(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLS(key: string, value: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* noop */
  }
}

function removeLS(key: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* noop */
  }
}

export function useSettings() {
  const [hasApiKey, setHasApiKey] = useState<boolean>(() => !!readLS(LS_API_KEY));
  const [selectedModel, setSelectedModelState] = useState<AnthropicModel>(
    () => (readLS(LS_MODEL) as AnthropicModel | null) ?? DEFAULT_MODEL
  );
  const [assistantName, setAssistantNameState] = useState<string>(
    () => readLS(LS_ASSISTANT_NAME) ?? DEFAULT_ASSISTANT_NAME
  );
  const [activeTheme, setActiveThemeState] = useState<ThemeId>(
    () => (readLS(LS_THEME) as ThemeId | null) ?? DEFAULT_THEME
  );

  const saveApiKey = useCallback((key: string) => {
    writeLS(LS_API_KEY, obfuscate(key));
    setHasApiKey(true);
  }, []);

  const removeApiKey = useCallback(() => {
    removeLS(LS_API_KEY);
    setHasApiKey(false);
  }, []);

  const getApiKey = useCallback((): string => {
    const stored = readLS(LS_API_KEY);
    if (!stored) return "";
    return deobfuscate(stored);
  }, []);

  const setModel = useCallback((model: AnthropicModel) => {
    writeLS(LS_MODEL, model);
    setSelectedModelState(model);
  }, []);

  const setAssistantName = useCallback((name: string) => {
    writeLS(LS_ASSISTANT_NAME, name);
    setAssistantNameState(name);
  }, []);

  const setTheme = useCallback((theme: ThemeId) => {
    writeLS(LS_THEME, theme);
    setActiveThemeState(theme);
    dispatchThemeChange(theme);
  }, []);

  const clearAll = useCallback(() => {
    removeLS(LS_API_KEY);
    removeLS(LS_MODEL);
    removeLS(LS_ASSISTANT_NAME);
    removeLS(LS_THEME);
    setHasApiKey(false);
    setSelectedModelState(DEFAULT_MODEL);
    setAssistantNameState(DEFAULT_ASSISTANT_NAME);
    setActiveThemeState(DEFAULT_THEME);
  }, []);

  return {
    hasApiKey,
    selectedModel,
    assistantName,
    activeTheme,
    isLoaded: true,
    saveApiKey,
    removeApiKey,
    getApiKey,
    setModel,
    setAssistantName,
    setTheme,
    clearAll,
  };
}
