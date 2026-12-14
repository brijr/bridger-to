"use client";

import * as React from "react";
import { announce } from "@ui-sdk/core";
import { CheckIcon, CopyIcon, XIcon } from "lucide-react";
import { Button } from "./button";

type CopyStatus = "idle" | "copied" | "failed";
type Feedback = (
  status: Exclude<CopyStatus, "idle">,
  message: string,
  error?: unknown,
) => void;

/**
 * Copies `value`. The icon shows the result, and screen readers hear it.
 * With children it is a text button; without, it is an icon named by `label`.
 */
function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Couldn’t copy",
  showStatus = false,
  onFeedback,
  onCopied,
  onCopyError,
  onClick,
  variant = "ghost",
  size,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof Button>,
  "value" | "aria-label" | "children"
> & {
  /** The text to copy, or a function that returns it when pressed. */
  value: string | (() => string);
  /** The icon button's accessible name. */
  label?: string;
  /** What screen readers hear after copying. */
  copiedLabel?: string;
  /** What screen readers hear when the browser refuses. */
  failedLabel?: string;
  /** Swap the visible text too, reserving room for the longest label. */
  showStatus?: boolean;
  /** Use an existing live region (e.g. a toast) instead of announcing twice. */
  onFeedback?: Feedback;
  onCopied?: (value: string) => void;
  onCopyError?: (error: unknown) => void;
  children?: React.ReactNode;
}) {
  const [status, finish] = useCopyStatus(onFeedback);
  // Each request still reports its result to the caller. Only the latest
  // press may update the icon, the announcement and the reset timer.
  const latest = React.useRef(0);

  React.useEffect(
    () => () => {
      latest.current++;
    },
    [],
  );

  async function copy() {
    const press = ++latest.current;
    let text: string;
    try {
      text = typeof value === "function" ? value() : value;
      await navigator.clipboard.writeText(text);
    } catch (error) {
      if (press === latest.current) finish("failed", failedLabel, error);
      onCopyError?.(error);
      return;
    }
    if (press === latest.current) finish("copied", copiedLabel);
    onCopied?.(text);
  }

  return (
    <Button
      variant={variant}
      size={size ?? (children == null ? "icon-sm" : "sm")}
      data-status={status}
      data-show-status={showStatus || undefined}
      aria-label={children == null ? label : undefined}
      onClick={(event, details) => {
        onClick?.(event, details);
        if (!event.defaultPrevented) void copy();
      }}
      {...props}
    >
      <CopyStatusIcon
        status={status}
        data-icon={children == null ? undefined : "inline-start"}
      />
      {showStatus && children != null ? (
        <span className="grid min-w-0 place-items-center">
          {(["idle", "copied", "failed"] as const).map((state) => (
            <span
              key={state}
              aria-hidden={state !== "idle"}
              data-current={state === status || undefined}
              className="col-start-1 row-start-1 opacity-0 transition-opacity duration-(--duration-state) ease-(--easing-state) data-current:opacity-100"
            >
              {state === "idle"
                ? children
                : state === "copied"
                  ? copiedLabel
                  : failedLabel}
            </span>
          ))}
        </span>
      ) : (
        children
      )}
    </Button>
  );
}

/**
 * The result of the last press. `finish` shows it for two seconds and
 * announces `message`. ShareButton uses it too.
 */
function useCopyStatus(onFeedback?: Feedback) {
  const [status, setStatus] = React.useState<CopyStatus>("idle");
  // Counts presses, so pressing again restarts the wait.
  const [press, setPress] = React.useState(0);

  React.useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), 2000);
    return () => clearTimeout(timer);
  }, [status, press]);

  function finish(
    next: Exclude<CopyStatus, "idle">,
    message: string,
    error?: unknown,
  ) {
    setStatus(next);
    setPress((count) => count + 1);
    if (onFeedback) onFeedback(next, message, error);
    else announce(message);
  }

  return [status, finish] as const;
}

/** Swaps `icon` for a check or an X to show the result. */
function CopyStatusIcon({
  status,
  icon = CopyIcon,
  ...props
}: {
  status: CopyStatus;
  /** What shows before a press. */
  icon?: React.ComponentType<React.ComponentProps<"svg">>;
  "data-icon"?: "inline-start";
}) {
  const icons = [
    ["idle", icon],
    ["copied", CheckIcon],
    ["failed", XIcon],
  ] as const;

  return (
    <span aria-hidden="true" className="grid place-items-center" {...props}>
      {icons.map(([name, Icon]) => (
        <Icon
          key={name}
          data-shown={name === status || undefined}
          className="col-start-1 row-start-1 opacity-0 transition-opacity duration-(--duration-state) ease-(--easing-enter) data-shown:opacity-100 motion-safe:blur-[3px] motion-safe:transition-[opacity,scale,filter] motion-safe:not-data-shown:scale-30 motion-safe:data-shown:blur-none"
        />
      ))}
    </span>
  );
}

export { CopyButton, CopyStatusIcon, useCopyStatus, type CopyStatus };
