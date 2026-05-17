"use client";

export default function Hero() {
  return (
    <section
      className="
        relative
        animate-fadeIn
        flex
        flex-col
        items-center
        justify-center
        text-center
        max-w-7xl
        mx-auto
        px-6
        pt-40
        pb-14
      "
    >

      <div
        className="
          mb-8
          px-5
          py-2
          rounded-full
          border
          border-white/10
          bg-white/5
          backdrop-blur-xl
          text-sm
          text-gray-300
shadow-[0_0_20px_rgba(59,130,246,0.08)]
        "
      >
        ✨ AI Powered Research Platform
      </div>

      <h1
        className="
          text-7xl
          md:text-[120px]
          font-black
          leading-[0.9]
          tracking-[-4px]
          max-w-6xl
          drop-shadow-[0_0_40px_rgba(59,130,246,0.35)]
          text-white
        "
      >
        Understand{" "}
        <span
        suppressHydrationWarning
  className="inline-block text-transparent bg-clip-text"
  style={{
    backgroundImage:
      "linear-gradient(to right, #67e8f9, #3b82f6, #a855f7)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  }}
>
  Research Papers
</span>
        <br />
        Using AI
      </h1>

      <p
        className="
          mt-10
          text-2xl
          text-gray-400
          max-w-4xl
          leading-relaxed
        "
      >
        Upload PDFs, ask intelligent questions,
        generate summaries, create notes,
        and deeply understand academic content
        with your personal AI research assistant.
      </p>

    </section>
  );
}