import { SmoothScrollProvider, smoothScrollTo } from "./SmoothScrollProvider";

export function SmoothScroll(props) {
  return <SmoothScrollProvider {...props} />;
}

export { smoothScrollTo };
export default SmoothScroll;
