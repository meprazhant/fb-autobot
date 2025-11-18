"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const List = React.forwardRef<
  HTMLUListElement,
  React.HTMLAttributes<HTMLUListElement>
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn("space-y-2", className)}
    {...props}
  />
));
List.displayName = "List";

const ListItem = React.forwardRef<
  HTMLLIElement,
  React.LiHTMLAttributes<HTMLLIElement> & { active?: boolean }
>(({ className, active, ...props }, ref) => (
  <li
    ref={ref}
    className={cn(
      "block w-full cursor-pointer rounded-lg border p-3 text-left transition-colors hover:bg-muted/50",
      active && "bg-muted",
      className
    )}
    {...props}
  />
));
ListItem.displayName = "ListItem";

export { List, ListItem };
