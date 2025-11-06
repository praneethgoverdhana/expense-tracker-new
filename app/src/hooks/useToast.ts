import { toast } from "sonner";

/**
 * Hook for showing toast notifications
 * Wraps sonner toast library with convenient methods
 */
export function useToast() {
  /**
   * Show success toast
   */
  const success = (message: string, description?: string) => {
    toast.success(message, {
      description,
      duration: 3000,
    });
  };

  /**
   * Show error toast
   */
  const error = (message: string, description?: string) => {
    toast.error(message, {
      description,
      duration: 5000,
    });
  };

  /**
   * Show info toast
   */
  const info = (message: string, description?: string) => {
    toast.info(message, {
      description,
      duration: 3000,
    });
  };

  /**
   * Show warning toast
   */
  const warning = (message: string, description?: string) => {
    toast.warning(message, {
      description,
      duration: 4000,
    });
  };

  /**
   * Show loading toast (returns ID for dismissing)
   */
  const loading = (message: string) => {
    return toast.loading(message);
  };

  /**
   * Dismiss a specific toast by ID
   */
  const dismiss = (toastId: string | number) => {
    toast.dismiss(toastId);
  };

  /**
   * Promise toast - shows loading, then success or error
   */
  const promise = <T,>(
    promiseFn: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: Error) => string);
    }
  ) => {
    return toast.promise(promiseFn, messages);
  };

  return {
    success,
    error,
    info,
    warning,
    loading,
    dismiss,
    promise,
  };
}
