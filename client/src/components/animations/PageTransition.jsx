import { AnimatePresence, motion } from "motion/react";
import { useLocation } from "react-router-dom";
import { useMotion } from "./MotionProvider";
import { pageTransition } from "./motionConfig";
function PageTransition({ children }) {
  const location = useLocation();
  const { animationsEnabled } = useMotion();
  return <AnimatePresence mode="wait" initial={false}>
      <motion.div
    key={location.pathname}
    variants={animationsEnabled ? pageTransition : void 0}
    initial={animationsEnabled ? "initial" : false}
    animate={animationsEnabled ? "animate" : void 0}
    exit={animationsEnabled ? "exit" : void 0}
  >
        {children}
      </motion.div>
    </AnimatePresence>;
}
export {
  PageTransition
};
