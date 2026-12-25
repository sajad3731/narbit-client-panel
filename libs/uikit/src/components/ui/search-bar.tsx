"use client";

import * as React from "react";
import { Search, X } from "lucide-react";

import { cn } from "../../lib/utils";
import { Input } from "./input";
import { Spinner } from "./spinner";

export interface SearchBarProps extends Omit<
  React.ComponentProps<typeof Input>,
  "type"
> {
  /** Extra class names for the outer relative wrapper */
  containerClassName?: string;
  /** Accessible label for the clear button */
  clearAriaLabel?: string;
  /** Called after the input is cleared */
  onClear?: () => void;
  /**
   * The results on screen do not match the text yet (a debounce is running or
   * a request is out). Shows a spinner beside the clear button.
   */
  loading?: boolean;
  /** Accessible label for the spinner */
  loadingAriaLabel?: string;
}

const SearchBar = React.forwardRef<HTMLInputElement, SearchBarProps>(
  (
    {
      className,
      containerClassName,
      clearAriaLabel = "Clear search",
      onClear,
      loading = false,
      loadingAriaLabel = "Searching",
      value,
      defaultValue,
      onChange,
      disabled,
      readOnly,
      id,
      ...props
    },
    ref
  ) => {
    const inputRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    const isControlled = value !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = React.useState(() =>
      String(defaultValue ?? "")
    );

    const currentValue = isControlled ? String(value ?? "") : uncontrolledValue;
    const hasValue = currentValue.length > 0;
    const canClear = hasValue && !disabled && !readOnly;

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) {
        setUncontrolledValue(event.target.value);
      }
      onChange?.(event);
    };

    const handleClear = (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();

      if (!isControlled) {
        setUncontrolledValue("");
      }

      onChange?.({
        target: { value: "" },
        currentTarget: { value: "" },
      } as React.ChangeEvent<HTMLInputElement>);

      onClear?.();
      inputRef.current?.focus();
    };

    return (
      <div className={cn("relative", containerClassName)}>
        <Input
          ref={inputRef}
          type="text"
          role="searchbox"
          value={isControlled ? value : uncontrolledValue}
          disabled={disabled}
          readOnly={readOnly}
          onChange={handleChange}
          className={cn(loading ? "pe-16" : "pe-10", className)}
          id={id}
          aria-busy={loading || undefined}
          {...props}
        />

        {loading && (
          <Spinner
            aria-label={loadingAriaLabel}
            className="end-9 size-4 pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground"
          />
        )}

        {/* Fixed-size icon slot — both icons share the same box to avoid layout shift */}
        <div className="end-3 size-4 pointer-events-none absolute top-1/2 -translate-y-1/2">
          <Search
            aria-hidden
            className={cn(
              "inset-0 size-4 absolute text-muted-foreground transition-opacity duration-200",
              hasValue ? "opacity-0" : "opacity-100"
            )}
          />
          <button
            type="button"
            tabIndex={canClear ? 0 : -1}
            aria-label={clearAriaLabel}
            aria-hidden={!canClear}
            disabled={!canClear}
            onClick={handleClear}
            // Analytics: derived from the field id so a call site names the
            // control once. See docs/ANALYTICS_IDS.md §4.
            id={id ? `${id}-clear` : undefined}
            data-attr={id ? `${id}-clear` : undefined}
            className={cn(
              "inset-0 size-4 rounded-sm absolute flex items-center justify-center text-muted-foreground transition-opacity duration-200 hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none",
              canClear
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            )}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    );
  }
);

SearchBar.displayName = "SearchBar";

export { SearchBar };
