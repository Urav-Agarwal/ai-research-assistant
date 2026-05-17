import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import UploadBox from "@/components/UploadBox";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">

    {/* CINEMATIC BACKGROUND */}
<div className="absolute inset-0 overflow-hidden">

  {/* Base Gradient Atmosphere */}
  <div
    className="
    absolute
    inset-0
    bg-[radial-gradient(circle_at_top,rgba(30,64,175,0.18),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(147,51,234,0.14),transparent_35%),black]
    "
  />

  {/* TOP LEFT BLUE LIGHT */}
<div
  className="
  absolute
  top-[-10%]
  left-[-5%]
  w-[850px]
  h-[850px]
  bg-blue-500/25
  rounded-full
  blur-[220px]
  animate-ambientFloatSlow
  "
  style={{
    animationDuration: "0s",
  }}
/>

  {/* TOP RIGHT CYAN LIGHT */}
<div
  className="
  absolute
  top-[5%]
  right-[-10%]
  w-[750px]
  h-[750px]
  bg-cyan-400/20
  rounded-full
  blur-[220px]
  animate-ambientFloatFast
  "
  style={{
    animationDuration: "26s",
    animationDelay: "2s",
  }}
/>

  {/* BOTTOM RIGHT PURPLE LIGHT */}
<div
  className="
  absolute
  bottom-[-20%]
  right-[0%]
  w-[900px]
  h-[900px]
  bg-purple-600/20
  rounded-full
  blur-[240px]
  animate-ambientFloatSlow
  "
  style={{
    animationDuration: "30s",
    animationDelay: "5s",
  }}
/>

<div
  className="
    absolute
    top-[10%]
    right-[-10%]
    w-[700px]
    h-[700px]
    bg-cyan-500/10
    rounded-full
    blur-[180px]
    animate-ambientFloatSlow
  "
  style={{
    animationDelay: "4s",
  }}
/>

{/* LEFT PINK LIGHT */}
<div
  className="
  absolute
  bottom-[5%]
  left-[-10%]
  w-[650px]
  h-[650px]
  bg-pink-500/15
  rounded-full
  blur-[220px]
  animate-ambientFloatFast
  "
  style={{
    animationDuration: "24s",
    animationDelay: "1s",
  }}
/>

{/* CENTER VIOLET ATMOSPHERE */}
<div
  className="
  absolute
  top-[35%]
  left-1/2
  -translate-x-1/2
  w-[1000px]
  h-[500px]
  bg-violet-500/10
  rounded-full
  blur-[180px]
  "
/>

  {/* Floating Fog Layer */}
  <div
    className="
    absolute
    top-[35%]
    left-1/2
    -translate-x-1/2
    w-[1200px]
    h-[500px]
    bg-blue-400/10
    blur-[160px]
    rounded-full
    opacity-60
    animate-ambientFloatSlow
    "
    style={{
      animationDuration: "14s",
    }}
  />

  {/* Extra Cinematic Light */}
  <div
    className="
    absolute
    top-[60%]
    left-[20%]
    w-[500px]
    h-[500px]
    bg-cyan-500/10
    rounded-full
    blur-[150px]
    animate-ambientFloatFast
    "
    style={{
      animationDuration: "9s",
      animationDelay: "3s",
    }}
  />

  {/* Grid Overlay */}
  <div
    className="
    absolute
    inset-0
    opacity-[0.02]
    bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)]
    bg-[size:72px_72px]
    "
  />

</div>

{/* FLOATING CINEMATIC ORBS */}
<div className="absolute inset-0 overflow-hidden">

  <div
    className="
    absolute
    top-[12%]
    left-[8%]
    w-32
    h-32
    bg-cyan-400/20
    rounded-full
    blur-3xl
    animate-ambientFloatSlow
    "
    style={{
      animationDuration: "7s",
    }}
  />

  <div
    className="
    absolute
    top-[28%]
    right-[10%]
    w-40
    h-40
    bg-blue-500/15
    rounded-full
    blur-3xl
    animate-ambientFloatFast
    "
    style={{
      animationDuration: "9s",
      animationDelay: "2s",
    }}
  />

  <div
    className="
    absolute
    bottom-[15%]
    left-[12%]
    w-36
    h-36
    bg-purple-500/15
    rounded-full
    blur-3xl
    animate-ambientFloatSlow
    "
    style={{
      animationDuration: "10s",
      animationDelay: "1s",
    }}
  />

  <div
    className="
    absolute
    top-[65%]
    right-[22%]
    w-28
    h-28
    bg-pink-500/15
    rounded-full
    blur-3xl
    animate-ambientFloatFast
    "
    style={{
      animationDuration: "8s",
      animationDelay: "3s",
    }}
  />

  <div
    className="
    absolute
    top-[45%]
    left-[70%]
    w-24
    h-24
    bg-white/10
    rounded-full
    blur-2xl
    animate-ambientFloatSlow
    "
    style={{
      animationDuration: "11s",
      animationDelay: "2s",
    }}
  />

</div>

      {/* Content */}
      <div className="relative z-10">
        <Navbar />

        <div className="max-w-7xl mx-auto">
          <Hero />
          <UploadBox />
        </div>
      </div>

    </main>
  );
}