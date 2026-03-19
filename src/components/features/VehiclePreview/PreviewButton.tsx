"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Wand2 } from "lucide-react";
import { buttonStyles } from "@/components/ui/Button";
import { VehiclePreviewModal } from "./VehiclePreviewModal";

interface PreviewButtonProps {
  className?: string;
  size?: "md" | "lg";
}

export function PreviewButton({ className = "", size = "lg" }: PreviewButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <motion.button
        onClick={() => setIsOpen(true)}
        className={`${buttonStyles({ variant: "primary", size })} group ${className}`}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
      >
        <Wand2 className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
        Preview Your Vehicle
      </motion.button>

      <VehiclePreviewModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
