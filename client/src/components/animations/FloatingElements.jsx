import { useMotion } from "./MotionProvider";

const DEFAULT_NODES = [
  { id: "orb-1", top: "14%", left: "6%", size: "w-3 h-3", shape: "rounded-full bg-[#8B5CF6]/45", delay: "0s" },
  { id: "orb-2", top: "26%", right: "8%", size: "w-4 h-4", shape: "rounded-md rotate-45 border border-[#22D3EE]/45", delay: "0.9s" },
  { id: "orb-3", bottom: "22%", left: "10%", size: "w-2.5 h-2.5", shape: "rounded-full bg-[#22D3EE]/40", delay: "1.6s" },
  { id: "orb-4", bottom: "16%", right: "12%", size: "w-3.5 h-3.5", shape: "rounded-sm rotate-12 border border-[#8B5CF6]/45", delay: "2.2s" }
];

export function FloatingElements({ className = "", items = DEFAULT_NODES }) {
  const { animationsEnabled, capabilities } = useMotion();
  if (!animationsEnabled || !capabilities.allowParallax) {
    return null;
  }

  return (
    <div aria-hidden="true" className={`pointer-events-none hidden lg:block absolute inset-0 overflow-hidden ${className}`}>
      {items.map((node) => (
        <span
          key={node.id}
          className={`absolute ${node.size} ${node.shape} animate-float-gentle opacity-70`}
          style={{
            top: node.top,
            left: node.left,
            right: node.right,
            bottom: node.bottom,
            animationDelay: node.delay
          }}
        />
      ))}
    </div>
  );
}

export default FloatingElements;
