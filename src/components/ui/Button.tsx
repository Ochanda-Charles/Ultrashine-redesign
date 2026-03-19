"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";

interface ButtonStyleOptions {
  variant?: "primary" | "outline" | "ghost" | "whatsapp";
  size?: "sm" | "md" | "lg";
}

const variantClasses: Record<string, string> = {
  primary:
    "bg-brand-400 text-white hover:bg-brand-300 active:bg-brand-600 font-semibold shadow-lg shadow-brand-500/20 hover:shadow-brand-400/30",
  outline:
    "border border-brand-500/50 text-brand-400 hover:bg-brand-500/10 hover:border-brand-400",
  ghost: "text-white/80 hover:text-white hover:bg-white/5",
  whatsapp:
    "bg-whatsapp text-white hover:bg-whatsapp-dark active:bg-emerald-dark font-semibold shadow-lg shadow-whatsapp/20",
};

const sizeClasses: Record<string, string> = {
  sm: "px-4 py-2 text-sm rounded-lg",
  md: "px-6 py-2.5 text-sm rounded-lg",
  lg: "px-8 py-3 text-base rounded-xl",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
}: ButtonStyleOptions = {}) {
  return `inline-flex items-center justify-center gap-2 transition-all duration-200 ${variantClasses[variant]} ${sizeClasses[size]}`;
}

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonStyleOptions {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", className = "", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`${buttonStyles({ variant, size })} ${className}`}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
