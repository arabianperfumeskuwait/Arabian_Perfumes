
"use client";

import { motion } from "framer-motion";

type Accord = {
  name: string;
  strength: number;
  color: string;
  textColor?: string;
};

export default function AnimatedMainAccords({
  accords,
}: {
  accords: Accord[];
}) {
  return (
    <div className="flex w-full flex-col gap-0">
      {accords.map((accord, index) => (
        <motion.div
          key={accord.name}
          initial={{ width: 0, opacity: 0 }}
          whileInView={{
            width: `${accord.strength}%`,
            opacity: 1,
          }}
          viewport={{
            once: true,
            amount: 0.3,
          }}
          transition={{
            width: {
              duration: 0.9,
              delay: index * 0.12,
              ease: [0.22, 1, 0.36, 1],
            },
            opacity: {
              duration: 0.4,
              delay: index * 0.12,
            },
          }}
          className="flex h-[32px] items-center justify-center rounded-r-[16px] px-1 text-center sm:h-[44px] sm:rounded-r-[20px] md:h-[50px] md:rounded-r-[24px]"
          style={{
            backgroundColor: accord.color,
          }}
        >
          <span
            className="whitespace-nowrap text-[10px] font-medium capitalize sm:text-base md:text-xl"
            style={{
              color: accord.textColor ?? "#292727",
            }}
          >
            {accord.name}
          </span>
        </motion.div>
      ))}
    </div>
  );
}
