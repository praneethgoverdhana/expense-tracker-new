/**
 * Settings Repository - Operations for user settings
 */

import { db } from "./schema";
import type { Settings, GeneralSettings, NotificationSettings, AutoSchedulingSettings } from "@/types/settings";
import { DEFAULT_SETTINGS } from "@/types/settings";
import type { Category, Tag } from "@/types/common";

/**
 * Settings Repository
 */
export class SettingsRepository {
  private readonly SETTINGS_KEY = "user-settings";

  /**
   * Get user settings (creates default if not exists)
   */
  async get(): Promise<Settings> {
    try {
      let settings = await db.settings.get(this.SETTINGS_KEY);

      if (!settings) {
        // Create default settings
        await db.settings.add(DEFAULT_SETTINGS);
        settings = DEFAULT_SETTINGS;
      }

      return settings;
    } catch (error) {
      console.error("Error fetching settings:", error);
      throw new Error("Failed to fetch settings");
    }
  }

  /**
   * Update general settings
   */
  async updateGeneral(updates: Partial<GeneralSettings>): Promise<void> {
    try {
      const settings = await this.get();

      await db.settings.update(this.SETTINGS_KEY, {
        general: { ...settings.general, ...updates },
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating general settings:", error);
      throw new Error("Failed to update general settings");
    }
  }

  /**
   * Update notification settings
   */
  async updateNotifications(updates: Partial<NotificationSettings>): Promise<void> {
    try {
      const settings = await this.get();

      await db.settings.update(this.SETTINGS_KEY, {
        notifications: { ...settings.notifications, ...updates },
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating notification settings:", error);
      throw new Error("Failed to update notification settings");
    }
  }

  /**
   * Update auto-scheduling settings
   */
  async updateAutoScheduling(updates: Partial<AutoSchedulingSettings>): Promise<void> {
    try {
      const settings = await this.get();

      await db.settings.update(this.SETTINGS_KEY, {
        autoScheduling: { ...settings.autoScheduling, ...updates },
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating auto-scheduling settings:", error);
      throw new Error("Failed to update auto-scheduling settings");
    }
  }

  /**
   * Get all categories
   */
  async getCategories(): Promise<Category[]> {
    try {
      const settings = await this.get();
      return settings.categories;
    } catch (error) {
      console.error("Error fetching categories:", error);
      throw new Error("Failed to fetch categories");
    }
  }

  /**
   * Get a category by ID
   */
  async getCategoryById(id: string): Promise<Category | undefined> {
    try {
      const categories = await this.getCategories();
      return categories.find((cat) => cat.id === id);
    } catch (error) {
      console.error("Error fetching category by ID:", error);
      throw new Error("Failed to fetch category");
    }
  }

  /**
   * Add a new category
   */
  async addCategory(category: Omit<Category, "id">): Promise<string> {
    try {
      const settings = await this.get();
      const newCategory: Category = {
        ...category,
        id: crypto.randomUUID(),
      };

      const updatedCategories = [...settings.categories, newCategory];

      await db.settings.update(this.SETTINGS_KEY, {
        categories: updatedCategories,
        updatedAt: new Date(),
      });

      return newCategory.id;
    } catch (error) {
      console.error("Error adding category:", error);
      throw new Error("Failed to add category");
    }
  }

  /**
   * Update an existing category
   */
  async updateCategory(id: string, updates: Partial<Omit<Category, "id">>): Promise<void> {
    try {
      const settings = await this.get();
      const categoryIndex = settings.categories.findIndex((cat) => cat.id === id);

      if (categoryIndex === -1) {
        throw new Error("Category not found");
      }

      const updatedCategories = [...settings.categories];
      updatedCategories[categoryIndex] = { ...updatedCategories[categoryIndex]!, ...updates };

      await db.settings.update(this.SETTINGS_KEY, {
        categories: updatedCategories,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating category:", error);
      throw new Error("Failed to update category");
    }
  }

  /**
   * Delete a category
   */
  async deleteCategory(id: string): Promise<void> {
    try {
      const settings = await this.get();
      const updatedCategories = settings.categories.filter((cat) => cat.id !== id);

      if (updatedCategories.length === settings.categories.length) {
        throw new Error("Category not found");
      }

      await db.settings.update(this.SETTINGS_KEY, {
        categories: updatedCategories,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error deleting category:", error);
      throw new Error("Failed to delete category");
    }
  }

  /**
   * Get all tags
   */
  async getTags(): Promise<Tag[]> {
    try {
      const settings = await this.get();
      return settings.tags;
    } catch (error) {
      console.error("Error fetching tags:", error);
      throw new Error("Failed to fetch tags");
    }
  }

  /**
   * Get a tag by ID
   */
  async getTagById(id: string): Promise<Tag | undefined> {
    try {
      const tags = await this.getTags();
      return tags.find((tag) => tag.id === id);
    } catch (error) {
      console.error("Error fetching tag by ID:", error);
      throw new Error("Failed to fetch tag");
    }
  }

  /**
   * Add a new tag
   */
  async addTag(tag: Omit<Tag, "id">): Promise<string> {
    try {
      const settings = await this.get();
      const newTag: Tag = {
        ...tag,
        id: crypto.randomUUID(),
      };

      const updatedTags = [...settings.tags, newTag];

      await db.settings.update(this.SETTINGS_KEY, {
        tags: updatedTags,
        updatedAt: new Date(),
      });

      return newTag.id;
    } catch (error) {
      console.error("Error adding tag:", error);
      throw new Error("Failed to add tag");
    }
  }

  /**
   * Update an existing tag
   */
  async updateTag(id: string, updates: Partial<Omit<Tag, "id">>): Promise<void> {
    try {
      const settings = await this.get();
      const tagIndex = settings.tags.findIndex((tag) => tag.id === id);

      if (tagIndex === -1) {
        throw new Error("Tag not found");
      }

      const updatedTags = [...settings.tags];
      updatedTags[tagIndex] = { ...updatedTags[tagIndex]!, ...updates };

      await db.settings.update(this.SETTINGS_KEY, {
        tags: updatedTags,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error updating tag:", error);
      throw new Error("Failed to update tag");
    }
  }

  /**
   * Delete a tag
   */
  async deleteTag(id: string): Promise<void> {
    try {
      const settings = await this.get();
      const updatedTags = settings.tags.filter((tag) => tag.id !== id);

      if (updatedTags.length === settings.tags.length) {
        throw new Error("Tag not found");
      }

      await db.settings.update(this.SETTINGS_KEY, {
        tags: updatedTags,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error("Error deleting tag:", error);
      throw new Error("Failed to delete tag");
    }
  }

  /**
   * Reset settings to default
   */
  async reset(): Promise<void> {
    try {
      await db.settings.put(DEFAULT_SETTINGS);
    } catch (error) {
      console.error("Error resetting settings:", error);
      throw new Error("Failed to reset settings");
    }
  }
}

// Export singleton instance
export const settingsRepo = new SettingsRepository();
