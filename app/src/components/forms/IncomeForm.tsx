"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { incomeSchema } from "@/lib/validations/income";
import type { Income } from "@/types/income";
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
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, Plus, X, Info } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useSettings } from "@/context/SettingsContext";
import type { z } from "zod";

type IncomeFormData = z.infer<typeof incomeSchema>;

interface IncomeFormProps {
  income?: Income;
  onSubmit: (data: Omit<Income, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function IncomeForm({
  income,
  onSubmit,
  onCancel,
  isLoading = false,
}: IncomeFormProps) {
  const { settings } = useSettings();

  const form = useForm<IncomeFormData>({
    resolver: zodResolver(incomeSchema) as any,
    defaultValues: income
      ? {
          source: income.source,
          amount: income.amount,
          frequency: income.frequency,
          salaryDates: income.salaryDates,
          tags: income.tags?.map((tag) =>
            typeof tag === "string" ? tag : tag.id
          ),
          notes: income.notes || "",
          isActive: income.isActive,
        }
      : {
          source: "",
          amount: 0,
          frequency: "monthly",
          salaryDates: [],
          tags: [],
          notes: "",
          isActive: true,
        },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control as any,
    name: "salaryDates",
  });

  const watchedSalaryDates = form.watch("salaryDates");
  const watchedAmount = form.watch("amount");

  // Calculate total monthly income based on salary dates in current month
  const calculateMonthlyTotal = () => {
    if (!watchedSalaryDates || watchedSalaryDates.length === 0 || !watchedAmount) return 0;

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const datesInMonth = watchedSalaryDates.filter(date => {
      const d = new Date(date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    return datesInMonth.length * watchedAmount;
  };

  const monthlyTotal = calculateMonthlyTotal();

  const handleSubmit = async (data: IncomeFormData) => {
    await onSubmit(data as Omit<Income, "id" | "createdAt" | "updatedAt">);
  };

  const addSalaryDate = () => {
    append(new Date());
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        {/* Source Name */}
        <FormField
          control={form.control}
          name="source"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Income Source Name *</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Primary Job, Freelance Work" {...field} />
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
                <FormLabel>Amount per Payment ({settings.general.currency}) *</FormLabel>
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
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="bi-weekly">Bi-Weekly</SelectItem>
                    <SelectItem value="semi-monthly">Semi-Monthly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="variable">Variable</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Salary Dates Section (FR2) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <FormLabel>Payment Dates (FR2) *</FormLabel>
              <FormDescription>
                Add multiple salary/payment dates for this income source
              </FormDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addSalaryDate}
            >
              <Plus className="h-4 w-4 mr-1" />
              Add Date
            </Button>
          </div>

          {fields.length === 0 ? (
            <div className="border-2 border-dashed rounded-lg p-6 text-center text-muted-foreground">
              <CalendarIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No payment dates added yet</p>
              <p className="text-xs mt-1">Click "Add Date" to add your first payment date</p>
            </div>
          ) : (
            <div className="space-y-2">
              {fields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2">
                  <FormField
                    control={form.control}
                    name={`salaryDates.${index}`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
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
                                  <>
                                    {format(field.value, "PPP")}
                                    {index === 0 && (
                                      <Badge variant="secondary" className="ml-2">
                                        Next
                                      </Badge>
                                    )}
                                  </>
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
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {form.formState.errors.salaryDates && (
            <p className="text-sm font-medium text-destructive">
              {form.formState.errors.salaryDates.message}
            </p>
          )}
        </div>

        {/* Monthly Total Display */}
        {monthlyTotal > 0 && (
          <div className="p-4 bg-green-50 border-2 border-green-200 rounded-lg">
            <div className="flex items-start gap-2">
              <Info className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-green-900">
                  Estimated Monthly Income
                </h4>
                <p className="text-sm text-green-700 mt-1">
                  Based on {watchedSalaryDates?.filter(date => {
                    const d = new Date(date);
                    return d.getMonth() === new Date().getMonth();
                  }).length || 0} payment(s) in current month
                </p>
                <p className="text-2xl font-bold text-green-900 mt-2">
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: settings.general.currency,
                  }).format(monthlyTotal)}
                  /month
                </p>
              </div>
            </div>
          </div>
        )}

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
            {isLoading ? "Saving..." : income ? "Update" : "Add"} Income
          </Button>
        </div>
      </form>
    </Form>
  );
}
