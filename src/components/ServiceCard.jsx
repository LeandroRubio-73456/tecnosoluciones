const variants = {
  blue: "bg-primary-clear",
  green: "bg-accent-clear",
  red: "bg-service-red-clear",
};

function ServiceCard({ icon: Icon, title, description, variant = "blue" }) {
  const iconBg = variants[variant] ?? variants.blue;

  return (
    <article className="group relative flex items-stretch overflow-hidden rounded-2xl bg-white text-secondary shadow-xl shadow-secondary/25 transition-[transform,box-shadow] duration-300 motion-safe:hover:-translate-y-1 hover:shadow-2xl hover:shadow-secondary/30">
      <div
        className={`flex shrink-0 items-center px-5 sm:px-7 ${iconBg} transition-colors duration-300`}
      >
        <Icon
          className="size-8 transition-transform duration-300 motion-safe:group-hover:scale-110 motion-safe:group-hover:-rotate-6 sm:size-10"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </div>
      <div className="p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold tracking-tight sm:text-xl">
          {title}
        </h3>
        <p className="mt-1 text-secondary/75">{description}</p>
        <span
          aria-hidden="true"
          className="mt-3 block h-1 w-12 rounded-full bg-accent transition-[width] duration-300 group-hover:w-20"
        />
      </div>
    </article>
  );
}

export default ServiceCard;
