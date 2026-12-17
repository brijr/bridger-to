import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  type LucideProps,
} from "lucide-react";
import { cn } from "@/lib/utils";

const variants = {
  "up-right": { Icon: ArrowUpRight, hover: "motion-safe:group-hover:rotate-45" },
  "down-right": {
    Icon: ArrowDownRight,
    hover: "motion-safe:group-hover:-rotate-45",
  },
  right: { Icon: ArrowRight, hover: "" },
};

export type CursorArrowVariant = keyof typeof variants;

interface CursorArrowProps extends LucideProps {
  variant?: CursorArrowVariant;
}

export function CursorArrow({
  variant = "up-right",
  className,
  ...props
}: CursorArrowProps) {
  const { Icon, hover } = variants[variant];

  return (
    <Icon
      className={cn(
        "origin-center motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out",
        hover,
        className,
      )}
      {...props}
    />
  );
}
