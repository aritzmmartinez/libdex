import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string;
  className?: string;
  "data-testid"?: string;
}

export function Checkbox({
  checked,
  onCheckedChange,
  label,
  className,
  "data-testid": testId,
}: CheckboxProps) {
  return (
    <label
      className={cn(
        "flex items-center gap-2 cursor-pointer select-none group",
        className,
      )}
    >
      <CheckboxPrimitive.Root
        data-testid={testId}
        checked={checked}
        onCheckedChange={(val) => onCheckedChange(val === true)}
        className="relative flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1"
        style={
          checked
            ? {
                background: "var(--accent-yellow)",
                borderColor: "var(--accent-yellow)",
              }
            : {
                background: "var(--surface-2)",
                borderColor: "var(--border)",
              }
        }
      >
        <CheckboxPrimitive.Indicator className="flex items-center justify-center">
          <Check
            size={10}
            strokeWidth={3}
            style={{ color: "#0a0a0a" }}
          />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      {label && (
        <span
          className="text-xs transition-colors"
          style={{ color: checked ? "var(--text)" : "var(--text-2)" }}
        >
          {label}
        </span>
      )}
    </label>
  );
}
