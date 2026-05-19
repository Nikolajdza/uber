"use client";

import * as React from "react";
import { motion } from "framer-motion";

export default function PassengerTemplate({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0.92, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="h-full"
    >
      {children}
    </motion.div>
  );
}
