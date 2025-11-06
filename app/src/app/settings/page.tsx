"use client";

import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { useSettings } from "@/context/SettingsContext";
import { useIndexedDB } from "@/hooks/useIndexedDB";
import { useToast } from "@/hooks/useToast";
import { CategoryManager } from "@/components/settings/CategoryManager";
import { TagManager } from "@/components/settings/TagManager";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  Settings as SettingsIcon,
  Download,
  Upload,
  Trash2,
  Database,
  Bell,
  Zap,
  DollarSign,
} from "lucide-react";
import type { CurrencyCode, DateFormat, WeekStartDay } from "@/types/common";

export default function SettingsPage() {
  const { settings, updateGeneralSettings, updateNotificationSettings, updateAutoSchedulingSettings } = useSettings();
  const { downloadBackup, importData, clearData, getStats } = useIndexedDB();
  const { success, error: showError, info } = useToast();

  const [activeTab, setActiveTab] = useState("general");
  const [showClearDialog, setShowClearDialog] = useState(false);

  // General Settings
  const handleCurrencyChange = async (currency: CurrencyCode) => {
    const symbols: Record<CurrencyCode, string> = {
      USD: "$",
      EUR: "€",
      GBP: "£",
      CAD: "CA$",
      AUD: "A$",
    };

    await updateGeneralSettings({
      currency,
      currencySymbol: symbols[currency]!,
    });
    success("Currency updated");
  };

  const handleDateFormatChange = async (dateFormat: DateFormat) => {
    await updateGeneralSettings({ dateFormat });
    success("Date format updated");
  };

  const handleWeekStartChange = async (weekStartDay: WeekStartDay) => {
    await updateGeneralSettings({ weekStartDay });
    success("Week start day updated");
  };

  const handleThemeChange = async (theme: "light" | "dark" | "system") => {
    await updateGeneralSettings({ theme });
    success("Theme updated");
  };

  // Notification Settings
  const handleEmailRemindersToggle = async (checked: boolean) => {
    await updateNotificationSettings({ emailReminders: checked });
    success(checked ? "Email reminders enabled" : "Email reminders disabled");
  };

  const handleBrowserNotificationsToggle = async (checked: boolean) => {
    await updateNotificationSettings({ browserNotifications: checked });
    success(checked ? "Browser notifications enabled" : "Browser notifications disabled");
  };

  const handleReminderDaysChange = async (days: string) => {
    const value = parseInt(days);
    if (isNaN(value) || value < 0) return;
    await updateNotificationSettings({ reminderDaysBefore: value });
  };

  const handleThresholdChange = async (amount: string) => {
    const value = parseFloat(amount);
    if (isNaN(value) || value < 0) return;
    await updateNotificationSettings({ reminderThresholdAmount: value });
  };

  // Auto-scheduling Settings
  const handleAutoSchedulingToggle = async (checked: boolean) => {
    await updateAutoSchedulingSettings({ enabled: checked });
    success(checked ? "Auto-scheduling enabled" : "Auto-scheduling disabled");
  };

  const handleRiskToleranceChange = async (riskTolerance: "conservative" | "moderate" | "aggressive") => {
    await updateAutoSchedulingSettings({ riskTolerance });
    success("Risk tolerance updated");
  };

  const handleMinIdleDaysChange = async (days: string) => {
    const value = parseInt(days);
    if (isNaN(value) || value < 0) return;
    await updateAutoSchedulingSettings({ minIdleDays: value });
  };

  const handleMaxIdleDaysChange = async (days: string) => {
    const value = parseInt(days);
    if (isNaN(value) || value < 0) return;
    await updateAutoSchedulingSettings({ maxIdleDays: value });
  };

  // Data Management
  const handleExport = async () => {
    try {
      await downloadBackup();
      success("Data exported successfully");
    } catch (err) {
      showError("Failed to export data");
      console.error(err);
    }
  };

  const handleImport = async () => {
    try {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".json";
      input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const data = JSON.parse(event.target?.result as string);
            await importData(data);
            success("Data imported successfully. Reloading...");
            setTimeout(() => window.location.reload(), 1500);
          } catch (err) {
            showError("Failed to import data. Invalid file format.");
            console.error(err);
          }
        };
        reader.readAsText(file);
      };
      input.click();
    } catch (err) {
      showError("Failed to import data");
      console.error(err);
    }
  };

  const handleClearData = async () => {
    try {
      await clearData();
      success("All data cleared. Reloading...");
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      showError("Failed to clear data");
      console.error(err);
    }
  };

  const handleViewStats = async () => {
    try {
      const stats = await getStats();
      info(
        `Database Stats:\n` +
        `Recurring Expenses: ${stats.recurringExpensesCount}\n` +
        `Irregular Expenses: ${stats.irregularExpensesCount}\n` +
        `Income Sources: ${stats.incomeSourcesCount}\n` +
        `Has Settings: ${stats.hasSettings ? "Yes" : "No"}`
      );
    } catch (err) {
      showError("Failed to get stats");
      console.error(err);
    }
  };

  return (
    <MainLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <SettingsIcon className="h-8 w-8" />
            Settings
          </h1>
          <p className="text-muted-foreground">
            Manage your preferences, categories, and application data
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="tags">Tags</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="auto-scheduling">Auto-Schedule</TabsTrigger>
            <TabsTrigger value="data">Data</TabsTrigger>
          </TabsList>

          {/* General Settings Tab */}
          <TabsContent value="general" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  General Preferences
                </CardTitle>
                <CardDescription>
                  Configure currency, date format, and display preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Currency</Label>
                    <Select value={settings.general.currency} onValueChange={handleCurrencyChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="GBP">GBP (£)</SelectItem>
                        <SelectItem value="CAD">CAD (CA$)</SelectItem>
                        <SelectItem value="AUD">AUD (A$)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Date Format</Label>
                    <Select value={settings.general.dateFormat} onValueChange={handleDateFormatChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                        <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                        <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Week Start Day</Label>
                    <Select value={settings.general.weekStartDay} onValueChange={handleWeekStartChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sunday">Sunday</SelectItem>
                        <SelectItem value="monday">Monday</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Theme</Label>
                    <Select value={settings.general.theme} onValueChange={handleThemeChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="system">System</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories">
            <Card>
              <CardContent className="pt-6">
                <CategoryManager />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tags Tab */}
          <TabsContent value="tags">
            <Card>
              <CardContent className="pt-6">
                <TagManager />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Notification Preferences
                </CardTitle>
                <CardDescription>
                  Configure reminders and notification settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="emailReminders"
                    checked={settings.notifications.emailReminders}
                    onCheckedChange={handleEmailRemindersToggle}
                  />
                  <Label htmlFor="emailReminders" className="font-normal cursor-pointer">
                    Enable email reminders (Coming soon)
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="browserNotifications"
                    checked={settings.notifications.browserNotifications}
                    onCheckedChange={handleBrowserNotificationsToggle}
                  />
                  <Label htmlFor="browserNotifications" className="font-normal cursor-pointer">
                    Enable browser notifications
                  </Label>
                </div>

                <div className="space-y-2">
                  <Label>Reminder Days Before Due Date</Label>
                  <Input
                    type="number"
                    min="0"
                    value={settings.notifications.reminderDaysBefore}
                    onChange={(e) => handleReminderDaysChange(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Get notified this many days before a bill is due
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Reminder Threshold Amount ({settings.general.currencySymbol})</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={settings.notifications.reminderThresholdAmount}
                    onChange={(e) => handleThresholdChange(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Only remind for expenses above this amount
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Auto-scheduling Tab */}
          <TabsContent value="auto-scheduling" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Auto-Scheduling Preferences
                </CardTitle>
                <CardDescription>
                  Configure how the system automatically schedules your payments
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="autoScheduling"
                    checked={settings.autoScheduling.enabled}
                    onCheckedChange={handleAutoSchedulingToggle}
                  />
                  <Label htmlFor="autoScheduling" className="font-normal cursor-pointer">
                    Enable automatic payment scheduling
                  </Label>
                </div>

                <div className="space-y-2">
                  <Label>Risk Tolerance</Label>
                  <Select
                    value={settings.autoScheduling.riskTolerance}
                    onValueChange={handleRiskToleranceChange}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="conservative">Conservative - Minimize risk</SelectItem>
                      <SelectItem value="moderate">Moderate - Balanced approach</SelectItem>
                      <SelectItem value="aggressive">Aggressive - Maximize efficiency</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Controls how the system balances payment timing and risk
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Minimum Idle Days</Label>
                    <Input
                      type="number"
                      min="0"
                      value={settings.autoScheduling.minIdleDays}
                      onChange={(e) => handleMinIdleDaysChange(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Minimum days between receiving salary and making payment
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Maximum Idle Days</Label>
                    <Input
                      type="number"
                      min="0"
                      value={settings.autoScheduling.maxIdleDays}
                      onChange={(e) => handleMaxIdleDaysChange(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Maximum days to hold cash before payment (optimize cash flow)
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Data Management Tab */}
          <TabsContent value="data" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Data Management
                </CardTitle>
                <CardDescription>
                  Export, import, backup, or clear your application data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Button onClick={handleExport} className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Export Data
                  </Button>

                  <Button onClick={handleImport} variant="outline" className="w-full">
                    <Upload className="h-4 w-4 mr-2" />
                    Import Data
                  </Button>
                </div>

                <Button onClick={handleViewStats} variant="outline" className="w-full">
                  <Database className="h-4 w-4 mr-2" />
                  View Database Statistics
                </Button>

                <div className="pt-4 border-t">
                  <h4 className="font-semibold text-red-600 mb-2">Danger Zone</h4>
                  <Button
                    onClick={() => setShowClearDialog(true)}
                    variant="outline"
                    className="w-full border-red-600 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear All Data
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    This action cannot be undone. All expenses, income, and settings will be permanently deleted.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Clear Data Confirmation */}
        <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete all your expenses, income sources, and settings from the database.
                <br /><br />
                Please type <strong>DELETE</strong> to confirm.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleClearData}
                className="bg-red-600 hover:bg-red-700"
              >
                Clear All Data
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}
