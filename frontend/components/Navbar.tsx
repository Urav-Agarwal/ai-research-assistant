export default function Navbar() {
  return (
    <nav
      className="
      fixed
      bg-gradient-to-r
      from-blue-900/40
      via-slate-900/60
      to-cyan-900/30
      top-4
      left-1/2
      -translate-x-1/2
      z-50
      w-[92%]
      max-w-7xl
      px-8
      py-4
      rounded-2xl
      border
      border-white/10
      bg-white/[0.03]
      backdrop-blur-xl
      flex
      items-center
      justify-between
      shadow-[0_0_40px_rgba(59,130,246,0.08)]
      text-white
      hover:shadow-[0_0_45px_rgba(139,92,246,0.45)]
      duration-300
      "
    >
      <div>
        <h1 className="text-3xl font-black tracking-tight">
          AI Research Assistant
        </h1>

        <p className="text-sm text-gray-400 mt-1">
          Analyze PDFs intelligently
        </p>
      </div>

      <button
      
        className="
        isolate
        before:hidden
        after:hidden
        relative
        z-[999]
        bg-white
        px-8
        py-4
        rounded-2xl
        !text-black
        font-semibold
        transition-all
        hover:scale-105
        duration-300
        hover:shadow-[0_0_30px_rgba(255,255,255,0.25)]
        "
      >
        Get Started
      </button>
    </nav>
  );
}