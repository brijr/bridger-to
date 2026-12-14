import * as React from "react";
import { Button as ButtonPrimitive } from "@ui-sdk/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Two leading spans marked data-show="idle" and "pending" stack in one grid
// cell (see the base CSS), so a label swap never changes the button's width,
// and they cross-fade. Other pending content fades in; idle content returns at
// once, so nothing fades in on page load.
// Press immediately and ease back on release. Pending labels start at full size.
// The face scales to 97% and its after: grows so edge presses still land.
// Menu triggers stay still because their popups measure them.
// A label wider than its container wraps, and the button grows taller.
const buttonVariants = cva(
  "group/button ui-action relative inline-flex max-w-full shrink-0 items-center justify-center rounded-[calc(var(--radius)*var(--action-radius-scale,1))] border border-transparent bg-clip-padding text-center text-sm text-balance wrap-anywhere transition-[color,background-color,opacity,scale] outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none has-[>span[data-show=idle]:first-child+span[data-show=pending]]:inline-grid has-[>span[data-show=idle]:first-child+span[data-show=pending]]:grid-flow-col aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:focus-visible:ring-destructive/60 data-pending:cursor-progress data-pending:opacity-70 data-pending:transition-[color,background-color,opacity] **:data-show:transition-[opacity,visibility] data-pending:**:data-[show=idle]:opacity-0 not-data-pending:**:data-[show=pending]:opacity-0 motion-safe:not-data-disabled:not-data-pending:not-aria-[haspopup]:active:scale-97 motion-safe:not-data-disabled:not-data-pending:not-aria-[haspopup]:active:transition-[color,background-color,opacity] dark:aria-invalid:border-destructive dark:aria-invalid:ring-destructive/40 dark:aria-invalid:focus-visible:ring-destructive/70 data-pending:**:data-[show=pending]:starting:opacity-0 pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-fine:active:after:absolute pointer-fine:active:after:-inset-[1.6%] data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:not-[button]:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary bg-(image:--gradient-primary) bg-clip-border text-primary-foreground [background-blend-mode:overlay,normal] shadow-(--elevation-primary) not-data-disabled:hover:bg-[color-mix(in_oklch,var(--primary),var(--background)_12%)]",
        outline:
          "border-border bg-card shadow-(--elevation-control) not-data-disabled:hover:bg-muted not-data-disabled:hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:not-data-disabled:hover:bg-input/50 dark:focus-visible:border-ring dark:aria-expanded:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground not-data-disabled:hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "not-data-disabled:hover:bg-muted not-data-disabled:hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:not-data-disabled:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive not-data-disabled:hover:bg-destructive/15 focus-visible:border-destructive focus-visible:ring-destructive/60 data-pending:opacity-100 dark:bg-destructive/20 dark:not-data-disabled:hover:bg-destructive/25 dark:focus-visible:ring-destructive/70",
        link: "text-primary decoration-brand underline-offset-4 not-data-disabled:hover:underline",
      },
      size: {
        default:
          "min-h-9 gap-1.5 px-3 py-1.5 has-data-[icon=inline-end]:pe-2.5 has-data-[icon=inline-start]:ps-2.5 pointer-coarse:min-w-11 pointer-coarse:after:-inset-y-1.25",
        xs: "min-h-7 gap-1 rounded-[min(calc(var(--radius-md)*var(--action-radius-scale,1)),12px)] px-2.5 py-1 text-[0.8125rem]/4 tracking-compact has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 pointer-coarse:min-w-11 pointer-coarse:after:-inset-y-2.25 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "min-h-8 gap-1.5 px-2.5 py-1.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 pointer-coarse:min-w-11 pointer-coarse:after:-inset-y-1.75",
        lg: "min-h-10 gap-2 px-4 py-2 has-data-[icon=inline-end]:pe-3.5 has-data-[icon=inline-start]:ps-3.5 pointer-coarse:min-w-11 pointer-coarse:after:-inset-y-0.75",
        icon: "size-9 pointer-coarse:after:-inset-1.25",
        "icon-xs":
          "size-7 rounded-[min(calc(var(--radius-md)*var(--action-radius-scale,1)),12px)] pointer-coarse:after:-inset-2.25",
        "icon-sm": "size-8 pointer-coarse:after:-inset-1.75",
        "icon-lg": "size-10 pointer-coarse:after:-inset-0.75",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: Omit<React.ComponentProps<typeof ButtonPrimitive>, "className"> &
  VariantProps<typeof buttonVariants> & { className?: string }) {
  return (
    <ButtonPrimitive
      data-variant={variant}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
