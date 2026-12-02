"use strict";

import { TOTAL_STORY_LEVELS } from "../domain/algebra-engine.js";

const STORAGE_KEY = "tiles_garden_web_v1";
const MAX_LEADERBOARD_ENTRIES = 8;
const MAX_PROFILES = 20;
const PROFILE_ID_RE = /^(guest|prof_[0-9]+_[0-9]+)$/;
const RUN_ID_RE = /^run_[0-9]+_[0-9]+$/;
const UNSAFE_UNICODE_RE = /[\u0000-\u001F\u007F-\u009F\u200B-\u200D\u202A-\u202E\u2066-\u2069\uFEFF]/g;

function createDefaultGuestProfile() {
  return {
    id: "guest",
    name: "Invitado",
    highestUnlocked: 1,
    completedLevels: [],
    bestEndlessStreak: 0,
    bestEndlessScore: 0,
    createdAt: new Date().toISOString()
  };
}

function createDefaultData() {
  return {
    version: 1,
    activeProfileId: "guest",
    profiles: [createDefaultGuestProfile()],
    leaderboard: []
  };
}

export function sanitizePlayerName(raw) {
  if (typeof raw !== "string") {
    return "";
  }
  return raw.replace(UNSAFE_UNICODE_RE, "").replace(/\s+/g, " ").trim().slice(0, 24);
}

function normalizeProfile(rawProfile) {
  if (!rawProfile || typeof rawProfile !== "object") {
    return null;
  }
  const id = typeof rawProfile.id === "string" && rawProfile.id.trim() ? rawProfile.id.trim() : "";
  const name = sanitizePlayerName(rawProfile.name);
  if (!PROFILE_ID_RE.test(id) || name.length < 2) {
    return null;
  }

  const completed = Array.isArray(rawProfile.completedLevels)
    ? Array.from(
        new Set(
          rawProfile.completedLevels
            .map((n) => Math.trunc(Number(n)))
            .filter((n) => Number.isFinite(n) && n >= 1 && n <= TOTAL_STORY_LEVELS)
        )
      ).sort((a, b) => a - b)
    : [];

  const highest = Math.max(
    1,
    Math.min(TOTAL_STORY_LEVELS, Math.trunc(Number(rawProfile.highestUnlocked) || 1))
  );

  return {
    id,
    name,
    highestUnlocked: highest,
    completedLevels: completed,
    bestEndlessStreak: Math.max(0, Math.trunc(Number(rawProfile.bestEndlessStreak) || 0)),
    bestEndlessScore: Math.max(0, Math.trunc(Number(rawProfile.bestEndlessScore) || 0)),
    createdAt: typeof rawProfile.createdAt === "string" ? rawProfile.createdAt : new Date().toISOString()
  };
}

function normalizeLeaderboardEntry(rawEntry) {
  if (!rawEntry || typeof rawEntry !== "object") {
    return null;
  }
  const playerName = sanitizePlayerName(rawEntry.playerName);
  const streak = Math.min(9999, Math.max(0, Math.trunc(Number(rawEntry.streak) || 0)));
  const score = Math.min(99999999, Math.max(0, Math.trunc(Number(rawEntry.score) || 0)));
  if (playerName.length < 2 || streak <= 0 || score <= 0) {
    return null;
  }
  const runId = typeof rawEntry.runId === "string" && RUN_ID_RE.test(rawEntry.runId) ? rawEntry.runId : null;
  return {
    id: typeof rawEntry.id === "string" ? rawEntry.id : `rec_${Date.now()}`,
    runId,
    playerName,
    streak,
    score,
    dateIso: typeof rawEntry.dateIso === "string" ? rawEntry.dateIso : new Date().toISOString()
  };
}

export function loadStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultData();
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return createDefaultData();
    }

    const profiles = Array.isArray(parsed.profiles)
      ? parsed.profiles.map(normalizeProfile).filter(Boolean).slice(0, MAX_PROFILES)
      : [];

    if (!profiles.some((p) => p.id === "guest")) {
      profiles.unshift(createDefaultGuestProfile());
    }

    const activeId = profiles.some((p) => p.id === parsed.activeProfileId)
      ? parsed.activeProfileId
      : profiles[0].id;

    const leaderboard = Array.isArray(parsed.leaderboard)
      ? parsed.leaderboard
          .map(normalizeLeaderboardEntry)
          .filter(Boolean)
          .sort((a, b) => b.score - a.score || b.streak - a.streak)
          .slice(0, MAX_LEADERBOARD_ENTRIES)
      : [];

    return {
      version: 1,
      activeProfileId: activeId,
      profiles,
      leaderboard
    };
  } catch {
    return createDefaultData();
  }
}

export function saveStorage(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function getActiveProfile(data) {
  return data.profiles.find((p) => p.id === data.activeProfileId) || data.profiles[0];
}

export function createProfile(data, rawName) {
  if (data.profiles.length >= MAX_PROFILES) {
    return {
      ok: false,
      error: "Límite de 20 perfiles locales alcanzado. Elimina uno para crear otro.",
      data
    };
  }

  const cleanName = sanitizePlayerName(rawName);
  if (cleanName.length < 2 || cleanName.length > 24) {
    return { ok: false, error: "El nombre debe tener entre 2 y 24 caracteres.", data };
  }

  const duplicate = data.profiles.some(
    (p) => p.name.toLocaleLowerCase("es") === cleanName.toLocaleLowerCase("es")
  );
  if (duplicate) {
    return { ok: false, error: "Ya existe un perfil local con ese nombre.", data };
  }

  const newProfile = {
    id: `prof_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    name: cleanName,
    highestUnlocked: 1,
    completedLevels: [],
    bestEndlessStreak: 0,
    bestEndlessScore: 0,
    createdAt: new Date().toISOString()
  };

  const next = {
    ...data,
    activeProfileId: newProfile.id,
    profiles: [...data.profiles, newProfile]
  };
  saveStorage(next);
  return { ok: true, error: "", data: next, profile: newProfile };
}

export function selectProfile(data, profileId) {
  if (!data.profiles.some((p) => p.id === profileId)) {
    return data;
  }
  const next = { ...data, activeProfileId: profileId };
  saveStorage(next);
  return next;
}

export function deleteProfile(data, profileId) {
  if (profileId === "guest") {
    return data;
  }
  const remaining = data.profiles.filter((p) => p.id !== profileId);
  const nextActive = data.activeProfileId === profileId ? "guest" : data.activeProfileId;
  const next = {
    ...data,
    activeProfileId: remaining.some((p) => p.id === nextActive) ? nextActive : "guest",
    profiles: remaining
  };
  saveStorage(next);
  return next;
}

export function recordStoryCompletion(data, levelNumber) {
  const safeLevel = Math.max(1, Math.min(TOTAL_STORY_LEVELS, Math.trunc(levelNumber)));
  const nextProfiles = data.profiles.map((p) => {
    if (p.id !== data.activeProfileId) {
      return p;
    }
    const completedSet = new Set(p.completedLevels);
    completedSet.add(safeLevel);
    const nextUnlocked = Math.min(TOTAL_STORY_LEVELS, Math.max(p.highestUnlocked, safeLevel + 1));
    return {
      ...p,
      highestUnlocked: nextUnlocked,
      completedLevels: Array.from(completedSet).sort((a, b) => a - b)
    };
  });

  const next = { ...data, profiles: nextProfiles };
  saveStorage(next);
  return next;
}

export function recordEndlessResult(data, streak, score, runId = null) {
  if (streak <= 0 || score <= 0) {
    return data;
  }
  const active = getActiveProfile(data);
  const nextProfiles = data.profiles.map((p) => {
    if (p.id !== active.id) {
      return p;
    }
    return {
      ...p,
      bestEndlessStreak: Math.max(p.bestEndlessStreak, streak),
      bestEndlessScore: Math.max(p.bestEndlessScore, score)
    };
  });

  const safeRunId = typeof runId === "string" && RUN_ID_RE.test(runId) ? runId : null;
  const nowIso = new Date().toISOString();
  const existingIdx = safeRunId
    ? data.leaderboard.findIndex((entry) => entry.runId === safeRunId)
    : -1;

  const nextPool = existingIdx !== -1
    ? data.leaderboard.map((entry, idx) =>
        idx === existingIdx
          ? {
              ...entry,
              playerName: active.name,
              streak: Math.max(entry.streak, streak),
              score: Math.max(entry.score, score),
              dateIso: nowIso
            }
          : entry
      )
    : [
        ...data.leaderboard,
        {
          id: `rec_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          runId: safeRunId,
          playerName: active.name,
          streak,
          score,
          dateIso: nowIso
        }
      ];

  const nextLeaderboard = nextPool
    .sort((a, b) => b.score - a.score || b.streak - a.streak)
    .slice(0, MAX_LEADERBOARD_ENTRIES);

  const next = {
    ...data,
    profiles: nextProfiles,
    leaderboard: nextLeaderboard
  };
  saveStorage(next);
  return next;
}

export function clearLeaderboard(data) {
  const next = { ...data, leaderboard: [] };
  saveStorage(next);
  return next;
}
