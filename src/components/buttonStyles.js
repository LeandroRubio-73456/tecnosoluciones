// Estilos compartidos por ButtonLink (<a>) y los <button> de formularios
const variants = {
  primary: "bg-accent text-secondary hover:bg-accent-clear",
  secondary:
    "border border-white/40 text-white hover:border-white hover:bg-white/10",
  // Para fondos claros
  ink: "bg-secondary text-white hover:bg-primary",
};

const sizes = {
  md: "px-6 py-3 text-base",
  sm: "px-4 py-2 text-sm",
};

export const buttonClasses = (variant = "primary", size = "md") =>
  `inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-[transform,box-shadow,background-color,border-color,color] duration-300 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 hover:shadow-lg hover:shadow-secondary/15 active:shadow-none ${sizes[size]} ${variants[variant]}`;
