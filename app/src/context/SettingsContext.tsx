"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import type { Settings } from "@/types/settings";
import type { Category, Tag } from "@/types/common";
import { DEFAULT_SETTINGS } from "@/types/settings";
import { settingsRepo } from "@/lib/db/settings-repository";

/**
 * Settings Context State
 */
interface SettingsState {
  // Settings
  settings: Settings;
  isLoading: boolean;
  error: string | null;

  // General Settings
  updateGeneralSettings: (settings: Partial<Settings["general"]>) => Promise<void>;

  // Notification Settings
  updateNotificationSettings: (settings: Partial<Settings["notifications"]>) => Promise<void>;

  // Auto-Scheduling Settings
  updateAutoSchedulingSettings: (settings: Partial<Settings["autoScheduling"]>) => Promise<void>;

  // Categories
  addCategory: (category: Omit<Category, "id">) => Promise<string>;
  updateCategory: (id: string, category: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  getCategory: (id: string) => Category | undefined;

  // Tags
  addTag: (tag: Omit<Tag, "id">) => Promise<string>;
  updateTag: (id: string, tag: Partial<Tag>) => Promise<void>;
  deleteTag: (id: string) => Promise<void>;
  getTag: (id: string) => Tag | undefined;

  // Data Management
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsState | undefined>(undefined);

/**
 * Settings Context Provider
 */
export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Load settings from IndexedDB
   */
  const refreshSettings = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const loadedSettings = await settingsRepo.get();
      setSettings(loadedSettings);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load settings";
      setError(message);
      console.error("Error loading settings:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Initialize: Load settings
   */
  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  // ==================== GENERAL SETTINGS ====================

  const updateGeneralSettings = useCallback(async (newSettings: Partial<Settings["general"]>) => {
    try {
      setIsLoading(true);
      await settingsRepo.updateGeneral(newSettings);
      const updated = await settingsRepo.get();
      setSettings(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update settings";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ==================== NOTIFICATION SETTINGS ====================

  const updateNotificationSettings = useCallback(async (newSettings: Partial<Settings["notifications"]>) => {
    try {
      setIsLoading(true);
      await settingsRepo.updateNotifications(newSettings);
      const updated = await settingsRepo.get();
      setSettings(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update notifications";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ==================== AUTO-SCHEDULING SETTINGS ====================

  const updateAutoSchedulingSettings = useCallback(async (newSettings: Partial<Settings["autoScheduling"]>) => {
    try {
      setIsLoading(true);
      await settingsRepo.updateAutoScheduling(newSettings);
      const updated = await settingsRepo.get();
      setSettings(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update auto-scheduling";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ==================== CATEGORIES ====================

  const addCategory = useCallback(async (category: Omit<Category, "id">) => {
    try {
      setIsLoading(true);
      const id = await settingsRepo.addCategory(category);
      const updated = await settingsRepo.get();
      setSettings(updated);
      return id;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to add category";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateCategory = useCallback(async (id: string, category: Partial<Category>) => {
    try {
      setIsLoading(true);
      await settingsRepo.updateCategory(id, category);
      const updated = await settingsRepo.get();
      setSettings(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update category";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteCategory = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      await settingsRepo.deleteCategory(id);
      const updated = await settingsRepo.get();
      setSettings(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete category";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getCategory = useCallback((id: string): Category | undefined => {
    return settings.categories.find((c) => c.id === id);
  }, [settings.categories]);

  // ==================== TAGS ====================

  const addTag = useCallback(async (tag: Omit<Tag, "id">) => {
    try {
      setIsLoading(true);
      const id = await settingsRepo.addTag(tag);
      const updated = await settingsRepo.get();
      setSettings(updated);
      return id;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to add tag";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateTag = useCallback(async (id: string, tag: Partial<Tag>) => {
    try {
      setIsLoading(true);
      await settingsRepo.updateTag(id, tag);
      const updated = await settingsRepo.get();
      setSettings(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update tag";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteTag = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      await settingsRepo.deleteTag(id);
      const updated = await settingsRepo.get();
      setSettings(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete tag";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getTag = useCallback((id: string): Tag | undefined => {
    return settings.tags.find((t) => t.id === id);
  }, [settings.tags]);

  const value: SettingsState = {
    // Settings
    settings,
    isLoading,
    error,

    // General Settings
    updateGeneralSettings,

    // Notification Settings
    updateNotificationSettings,

    // Auto-Scheduling Settings
    updateAutoSchedulingSettings,

    // Categories
    addCategory,
    updateCategory,
    deleteCategory,
    getCategory,

    // Tags
    addTag,
    updateTag,
    deleteTag,
    getTag,

    // Data Management
    refreshSettings,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

/**
 * Hook to use Settings Context
 */
export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
}
