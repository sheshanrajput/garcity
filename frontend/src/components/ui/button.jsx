import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap text-xs font-semibold transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:opacity-90 rounded-full",
        secondary:
          "bg-secondary text-secondary-foreground border border-border hover:bg-secondary/80 rounded-full",
        outline:
          "border border-border bg-transparent text-foreground shadow-xs hover:bg-secondary hover:text-secondary-foreground rounded-full",
        ghost:
          "text-foreground hover:bg-secondary hover:text-secondary-foreground rounded-xl",
        lavender:
          "bg-[#A78BFA] text-white hover:bg-[#8B5CF6] rounded-full",
        slate:
          "bg-[#334155] text-white hover:bg-[#1E293B] rounded-full",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 px-3.5 text-xs",
        lg: "h-10 px-6 text-sm",
        icon: "h-9 w-9 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
