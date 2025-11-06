"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { recurringExpenseSchema } from "@/lib/validations/expense";
import type { RecurringExpense } from "@/types/expense";
import { calculateProration } from "@/lib/calculations/proration";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarIcon, Info } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useSettings } from "@/context/SettingsContext";
import type { z } from "zod";

type RecurringExpenseFormData = z.infer<typeof recurringExpenseSchema>;

interface RecurringExpenseFormProps {
  expense?: RecurringExpense;
  onSubmit: (data: Omit<RecurringExpense, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function RecurringExpenseForm({
  expense,
  onSubmit,
  onCancel,
  isLoading = false,
}: RecurringExpenseFormProps) {
  const { settings } = useSettings();
  const [showCustomFrequency, setShowCustomFrequency] = useState(
    expense?.frequency === "custom"
  );

  const form = useForm<RecurringExpenseFormData>({
    resolver: zodResolver(recurringExpenseSchema),
    defaultValues: expense
      ? {
          label: expense.label,
          amount: expense.amount,
          frequency: expense.frequency,
          customFrequencyMonths: expense.customFrequencyMonths,
          nextDueDate: expense.nextDueDate,
          category: typeof expense.category === "string" ? expense.category : expense.category?.id,
          tags: expense.tags?.map((tag) =>
            typeof tag === "string" ? tag : tag.id
          ),
          notes: expense.notes || "",
          isActive: expense.isActive,
        }
      : {
          label: "",
          amount: 0,
          frequency: "monthly",
          nextDueDate: new Date(),
          category: undefined,
          tags: [],
          notes: "",
          isActive: true,
        },
  });

  const watchedAmount = form.watch("amount");
  const watchedFrequency = form.watch("frequency");
  const watchedCustomMonths = form.watch("customFrequencyMonths");

  // Calculate proration
  const prorationResult =
    watchedAmount && watchedFrequency
      ? calculateProration(
          watchedAmount,
          watchedFrequency,
          watchedCustomMonths
        )
      : null;

  const handleSubmit = async (data: RecurringExpenseFormData) => {
    await onSubmit(data as Omit<RecurringExpense, "id" | "createdAt" | "updatedAt">);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        {/* Name */}
        <FormField
          control={form.control}
          name="label"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Expense Name *</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Rent, Car Payment" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Amount and Frequency Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount ({settings.general.currency}) *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...field}
                    onChange={(e) => field.onChange(parseFloat(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="frequency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Frequency *</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    setShowCustomFrequency(value === "custom");
                  }}
                  defaultValue={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="semi-annual">Semi-Annual</SelectItem>
                    <SelectItem value="annual">Annual</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Custom Frequency */}
        {showCustomFrequency && (
          <FormField
            control={form.control}
            name="customFrequencyMonths"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Custom Frequency (Months) *</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    max="60"
                    placeholder="e.g., 3 for every 3 months"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                  />
                </FormControl>
                <FormDescription>
                  How many months between payments (1-60)
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Proration Display */}
        {prorationResult && (
          <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
            <div className="flex items-start gap-2">
              <Info className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900">
                  Monthly Proration (FR3)
                </h4>
                <p className="text-sm text-blue-700 mt-1">
                  {prorationResult.explanation}
                </p>
                <p className="text-2xl font-bold text-blue-900 mt-2">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: settings.general.currency,
                  }).format(prorationResult.monthlyAmount)}
                  /month
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Next Due Date */}
        <FormField
          control={form.control}
          name="nextDueDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Next Due Date *</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Pick a date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormDescription>When is the next payment due?</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Category */}
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {settings.categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Tags */}
        <FormField
          control={form.control}
          name="tags"
          render={() => (
            <FormItem>
              <FormLabel>Tags</FormLabel>
              <div className="flex flex-wrap gap-2">
                {settings.tags.map((tag) => (
                  <FormField
                    key={tag.id}
                    control={form.control}
                    name="tags"
                    render={({ field }) => {
                      return (
                        <FormItem
                          key={tag.id}
                          className="flex items-center space-x-2 space-y-0"
                        >
                          <FormControl>
                            <Checkbox
                              checked={field.value?.includes(tag.id)}
                              onCheckedChange={(checked) => {
                                return checked
                                  ? field.onChange([...(field.value || []), tag.id])
                                  : field.onChange(
                                      field.value?.filter(
                                        (value) => value !== tag.id
                                      )
                                    );
                              }}
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal cursor-pointer">
                            {tag.name}
                          </FormLabel>
                        </FormItem>
                      );
                    }}
                  />
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Input placeholder="Optional notes" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Active Status */}
        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex items-center space-x-2 space-y-0">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <FormLabel className="font-normal cursor-pointer">
                Active (include in calculations)
              </FormLabel>
            </FormItem>
          )}
        />

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Saving..." : expense ? "Update" : "Add"} Expense
          </Button>
        </div>
      </form>
    </Form>
  );
}
