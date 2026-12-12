"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { cinematicDefaults } from "@/config/cinematic";

interface VisitorPreferences {
  sound: boolean;
  toggleSound: () => void;
}

export const useVisitorPreferences = create<VisitorPreferences>()(
  persist(
    (set) => ({
      sound: cinematicDefaults.sound,
      toggleSound: () => set(({ sound }) => ({ sound: !sound })),
    }),
    { name: "cobranova-visitor", skipHydration: true, partialize: ({ sound }) => ({ sound }) },
  ),
);
