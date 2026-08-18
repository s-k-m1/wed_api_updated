import { useEffect, useRef, useState } from "react";

const variants = {
  up: "translate-y-8",
  left: "translate-x-8",
  right: "-translate-x-8",
  scale: "scale-95",
};

export function Reveal({ children, variant = "up", delay = 0, className = "", as: Tag = "div" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? "opacity-100 translate-x-0 translate-y-0 scale-100" : `opacity-0 ${variants[variant]}`
      } ${className}`}
    >
      {children}
    </Tag>
  );
}
