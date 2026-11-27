const styles = {
  primary: "bg-leaf text-white hover:bg-leaf-dark shadow-xs",
  secondary: "border border-emerald-200 bg-white text-forest hover:bg-emerald-50",
  danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
  ghost: "text-forest hover:bg-emerald-50/70",
};

export function buttonClass(variant = "primary") {
  return `inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant] || styles.primary}`;
}

export default function Button({ variant = "primary", className = "", type = "button", ...props }) {
  return <button type={type} className={`${buttonClass(variant)} ${className}`} {...props} />;
}
