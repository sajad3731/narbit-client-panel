"use client";

/**
 * Password Strength Checker Component
 * Shows password requirements with visual indicators
 * Changes icon from triangle-alert to check when requirement is met
 */

import React from "react";
import { Check, TriangleAlert } from "lucide-react";
import { cn } from "@narbit/uikit";

interface PasswordRequirement {
  label: string;
  check: (password: string) => boolean;
}

interface PasswordStrengthCheckerProps {
  password: string;
  requirements: PasswordRequirement[];
  className?: string;
}

export function PasswordStrengthChecker({
  password,
  requirements,
  className,
}: PasswordStrengthCheckerProps) {
  return (
    <div className={cn("space-y-2", className)}>
      {requirements.map((requirement, index) => {
        const isValid = requirement.check(password);

        return (
          <div
            key={index}
            className={cn(
              "flex items-center gap-2 text-sm transition-colors",
              isValid
                ? "text-green-600 dark:text-green-500"
                : "text-muted-foreground dark:text-muted-foreground"
            )}
          >
            {isValid ? (
              <Check className="h-4 w-4 shrink-0" />
            ) : (
              <TriangleAlert className="h-4 w-4 shrink-0 text-orange-500" />
            )}
            <span>{requirement.label}</span>
          </div>
        );
      })}
    </div>
  );
}
