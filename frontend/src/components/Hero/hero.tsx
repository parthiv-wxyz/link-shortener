import LinkForm from "@/components/LinkForm/LinkForm";

const Hero = () => {
  return (
    <section className="relative flex-1 flex flex-col items-center px-5 sm:px-8 pt-20 pb-16 sm:pt-28 sm:pb-24 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-dot-grid [mask-image:radial-gradient(ellipse_60%_70%_at_50%_20%,#000_20%,transparent_80%)]"
      />

      <div className="relative w-full max-w-2xl">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.035em] text-zinc-950 leading-[1.08]">
            Shorten links, effortlessly.
          </h1>
          <p className="mt-4 text-base sm:text-[17px] text-zinc-500 leading-relaxed max-w-md mx-auto">
            Turn long, messy URLs into clean, shareable links in one click.
          </p>
        </div>

        <div className="mt-10 sm:mt-12">
          <LinkForm />
        </div>
      </div>
    </section>
  );
};

export default Hero;
