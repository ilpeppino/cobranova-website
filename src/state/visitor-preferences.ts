"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { cinematicDefaults } from "@/config/cinematic";

interface VisitorPreferences {
  sound: boolean;
  introductionCompleted: boolean;
  toggleSound: () => void;
  completeIntroduction: () => void;
}

export const useVisitorPreferences = create<VisitorPreferences>()(
  persist(
    (set) => ({
      sound: cinematicDefaults.sound,
      introductionCompleted: false,
      toggleSound: () => set(({ sound }) => ({ sound: !sound })),
      completeIntroduction: () => set({ introductionCompleted: true }),
    }),
    {
      name: "cobranova-visitor",
      skipHydration: true,
      partialize: ({ sound, introductionCompleted }) => ({ sound, introductionCompleted }),
    },
  ),
);
