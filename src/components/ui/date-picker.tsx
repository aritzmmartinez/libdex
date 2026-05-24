import * as React from "react";
import { Popover } from "radix-ui";
import { DayPicker } from "react-day-picker";
import { format, parseISO, isValid } from "date-fns";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  value: string; // "YYYY-MM-DD" or ""
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  "data-testid"?: string;
}

function parseValue(value: string): Date | undefined {
  if (!value) return undefined;
  const d = parseISO(value);
  return isValid(d) ? d : undefined;
}

export function DatePicker({
  value,
  onChange,
  placeholder = "—",
  className,
  "data-testid": testId,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const selected = parseValue(value);

  const handleSelect = (day: Date | undefined) => {
    onChange(day ? format(day, "yyyy-MM-dd") : "");
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          data-testid={testId}
          className={cn(
            "input-field flex items-center justify-between gap-2 text-left",
            className,
          )}
        >
          <span style={{ color: selected ? "var(--text)" : "var(--text-muted)" }}>
            {selected ? format(selected, "dd MMM yyyy") : placeholder}
          </span>
          <CalendarDays size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          sideOffset={4}
          align="start"
          className="z-50 rounded-md border p-3"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
          }}
        >
          <DayPicker
            mode="single"
            selected={selected}
            onSelect={handleSelect}
            defaultMonth={selected}
            classNames={{
              root: "w-fit",
              months: "",
              month: "space-y-3",
              month_caption: "flex items-center justify-between px-1 mb-1",
              caption_label: "text-sm font-medium",
              nav: "flex items-center gap-1",
              button_previous: "btn-ghost p-1 h-7 w-7 justify-center",
              button_next: "btn-ghost p-1 h-7 w-7 justify-center",
              month_grid: "w-full border-collapse",
              weekdays: "",
              weekday: "text-[11px] pb-2 text-center font-normal",
              week: "",
              day: "p-0 text-center",
              day_button:
                "h-8 w-8 rounded-md text-sm transition-colors hover:bg-white/10 focus-visible:outline-none",
              selected:
                "[&>button]:bg-[var(--accent-yellow)] [&>button]:text-[#0a0a0a] [&>button]:font-semibold [&>button]:hover:bg-[var(--accent-yellow)]",
              today: "[&>button]:border [&>button]:border-white/20",
              outside: "[&>button]:opacity-25",
              disabled: "[&>button]:opacity-20 [&>button]:cursor-not-allowed",
              hidden: "invisible",
            }}
            components={{
              Chevron: ({ orientation }) =>
                orientation === "left" ? (
                  <ChevronLeft size={14} />
                ) : (
                  <ChevronRight size={14} />
                ),
            }}
            style={
              {
                "--rdp-accent-color": "var(--accent-yellow)",
                color: "var(--text)",
              } as React.CSSProperties
            }
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
