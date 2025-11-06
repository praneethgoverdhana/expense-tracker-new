"use client";

import { useState } from "react";
import { useSettings } from "@/context/SettingsContext";
import { useToast } from "@/hooks/useToast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Edit, Trash2, Tag } from "lucide-react";

const COLOR_OPTIONS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#ec4899", "#14b8a6", "#f97316", "#6b7280"];

export function TagManager() {
  const { settings, addTag, updateTag, deleteTag } = useSettings();
  const { success, error } = useToast();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<{ id: string; name: string; color?: string } | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    color: "#6b7280",
  });

  const resetForm = () => {
    setFormData({
      name: "",
      color: "#6b7280",
    });
  };

  const handleAdd = async () => {
    if (!formData.name.trim()) {
      error("Tag name is required");
      return;
    }

    try {
      await addTag({
        name: formData.name,
        color: formData.color,
      });
      success("Tag added successfully");
      setIsAddDialogOpen(false);
      resetForm();
    } catch (err) {
      error("Failed to add tag");
      console.error(err);
    }
  };

  const handleEdit = async () => {
    if (!editingTag || !formData.name.trim()) {
      error("Tag name is required");
      return;
    }

    try {
      await updateTag(editingTag.id, {
        name: formData.name,
        color: formData.color,
      });
      success("Tag updated successfully");
      setEditingTag(null);
      resetForm();
    } catch (err) {
      error("Failed to update tag");
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await deleteTag(deletingId);
      success("Tag deleted");
      setDeletingId(null);
    } catch (err) {
      error("Failed to delete tag");
      console.error(err);
    }
  };

  const openEditDialog = (tag: { id: string; name: string; color?: string }) => {
    setEditingTag(tag);
    setFormData({
      name: tag.name,
      color: tag.color || "#6b7280",
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Tags</h3>
          <p className="text-sm text-muted-foreground">
            Create custom tags for additional organization
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Tag
        </Button>
      </div>

      {settings.tags.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <Tag className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
          <p className="text-muted-foreground">No tags yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Create tags to add more context to your expenses and income
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {settings.tags.map((tag) => (
            <div
              key={tag.id}
              className="flex items-center gap-2 px-4 py-2 border-2 rounded-full group"
              style={{ borderColor: tag.color }}
            >
              <Badge
                variant="outline"
                className="border-0"
                style={{ backgroundColor: tag.color, color: "white" }}
              >
                {tag.name}
              </Badge>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => openEditDialog(tag)}
                >
                  <Edit className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => setDeletingId(tag.id)}
                >
                  <Trash2 className="h-3 w-3 text-red-600" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Tag</DialogTitle>
            <DialogDescription>
              Create a custom tag for organizing your data
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <Label>Tag Name *</Label>
              <Input
                placeholder="e.g., Urgent, Recurring, Work"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div>
              <Label>Color</Label>
              <div className="grid grid-cols-5 gap-2 mt-2">
                {COLOR_OPTIONS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`h-10 rounded border-2 transition-all ${
                      formData.color === color
                        ? "border-black scale-110"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setFormData({ ...formData, color })}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAdd}>Add Tag</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editingTag !== null} onOpenChange={(open) => !open && setEditingTag(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Tag</DialogTitle>
            <DialogDescription>
              Update tag details
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div>
              <Label>Tag Name *</Label>
              <Input
                placeholder="e.g., Urgent, Recurring, Work"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div>
              <Label>Color</Label>
              <div className="grid grid-cols-5 gap-2 mt-2">
                {COLOR_OPTIONS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={`h-10 rounded border-2 transition-all ${
                      formData.color === color
                        ? "border-black scale-110"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    style={{ backgroundColor: color }}
                    onClick={() => setFormData({ ...formData, color })}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setEditingTag(null)}>
              Cancel
            </Button>
            <Button onClick={handleEdit}>Update Tag</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deletingId !== null} onOpenChange={(open) => !open && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the tag.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
