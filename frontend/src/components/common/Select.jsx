export function Select({ children, ...props }) {
  return (
    <select {...props} className={`w-full px-3 py-2 bg-input-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 ${props.className || ""}`}>
      {children}
    </select>
  );
}
