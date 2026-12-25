"use client";

import { useHeroHeaderVariant } from "@/lib/hooks/useHeroHeaderVariant";
import Image from "next/image";
import { useEffect, useState } from "react";

type DustParticle = {
  id: number;
  size: number;
  top: number;
  left: number;
  duration: number;
  delay: number;
  opacity: number;
  driftX: number;
};

type SparkParticle = {
  id: number;
  size: number;
  top: number;
  left: number;
  duration: number;
  delay: number;
  opacity: number;
  driftX: number;
  rise: number; // چقدر جرقه به سمت بالا حرکت کنه
};

const DustParticles = ({ count = 30 }: { count?: number }) => {
  const [particles, setParticles] = useState<DustParticle[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with external value on mount
    setParticles(
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        size: Math.random() * 3 + 1.5,
        top: Math.random() * 100,
        left: Math.random() * 100,
        duration: Math.random() * 10 + 10,
        delay: Math.random() * -20,
        opacity: Math.random() * 0.35 + 0.15,
        driftX: Math.random() * 40 - 20,
      }))
    );
  }, [count]);

  return (
    <div className="pointer-events-none absolute inset-0 z-1 overflow-hidden">
      {particles.map((p) => (
        <span
          key={p.id}
          className="dust-particle absolute rounded-full bg-white"
          style={
            {
              width: `${p.size}px`,
              height: `${p.size}px`,
              top: `${p.top}%`,
              left: `${p.left}%`,
              opacity: p.opacity,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              "--drift-x": `${p.driftX}px`,
            } as React.CSSProperties
          }
        />
      ))}
      <style jsx>{`
        .dust-particle {
          animation-name: dust-float;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
          filter: blur(0.5px);
        }

        @keyframes dust-float {
          0% {
            transform: translate3d(0, 0, 0);
          }
          50% {
            transform: translate3d(var(--drift-x), -35px, 0);
          }
          100% {
            transform: translate3d(0, 0, 0);
          }
        }
      `}</style>
    </div>
  );
};

const FireSparks = ({ count = 22 }: { count?: number }) => {
  const [sparks, setSparks] = useState<SparkParticle[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with external value on mount
    setSparks(
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        size: Math.random() * 2.5 + 1.5, // 1.5px - 4px
        top: Math.random() * 100 + 20, // بیشتر از نیمه‌ی پایین شروع بشن
        left: Math.random() * 100,
        duration: Math.random() * 4 + 4, // 4s - 8s (سریع‌تر از دود)
        delay: Math.random() * -10,
        opacity: Math.random() * 0.5 + 0.4, // 0.4 - 0.9
        driftX: Math.random() * 50 - 25,
        rise: Math.random() * 150 + 100, // 100px - 250px بالا میره
      }))
    );
  }, [count]);

  return (
    <div className="pointer-events-none absolute inset-0 z-1 overflow-hidden">
      {sparks.map((s) => (
        <span
          key={s.id}
          className="spark-particle absolute rounded-full bg-[#FF7A1A]"
          style={
            {
              width: `${s.size}px`,
              height: `${s.size}px`,
              top: `${s.top}%`,
              left: `${s.left}%`,
              animationDuration: `${s.duration}s`,
              animationDelay: `${s.delay}s`,
              "--drift-x": `${s.driftX}px`,
              "--rise": `-${s.rise}px`,
              "--max-opacity": s.opacity,
              boxShadow:
                "0 0 4px 1px rgba(255,122,26,0.9), 0 0 8px 2px rgba(255,92,0,0.5)",
            } as React.CSSProperties
          }
        />
      ))}
      <style jsx>{`
        .spark-particle {
          animation-name: spark-rise;
          animation-timing-function: ease-out;
          animation-iteration-count: infinite;
          opacity: 0;
        }

        @keyframes spark-rise {
          0% {
            transform: translate3d(0, 0, 0);
            opacity: 0;
          }
          10% {
            opacity: var(--max-opacity);
          }
          50% {
            transform: translate3d(
              calc(var(--drift-x) * 0.5),
              calc(var(--rise) * 0.5),
              0
            );
            opacity: var(--max-opacity);
          }
          85% {
            opacity: 0.2;
          }
          100% {
            transform: translate3d(var(--drift-x), var(--rise), 0);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

const AboutHeroSection = () => {
  const heroRef = useHeroHeaderVariant("white");

  return (
    <section
      ref={heroRef}
      className="relative flex h-[80dvh] min-h-[600px] w-full flex-col items-center justify-center overflow-hidden bg-[#09090B] lg:h-[600px]"
    >
      <div className="absolute -top-32 mx-auto h-32 w-4/5 rounded-full bg-white/40 blur-[150px]"></div>

      {/* --dust particles-- */}
      <DustParticles count={50} />
      {/* --fire sparks-- */}
      <FireSparks count={22} />

      {/* --bg----- */}
      <div className="absolute top-0 z-1 mx-auto h-full w-full lg:max-w-[1072px]">
        <div className="absolute -top-full -right-[68%] aspect-square w-[1440px] rounded-full border border-white/40 opacity-50">
          <Image
            src={"/assets/images/about/btc.png"}
            alt=""
            width={36}
            height={36}
            className="absolute top-[52%] -left-4"
          />
        </div>
        <div className="absolute -top-5 -left-20 aspect-square w-[1310px] rounded-full border border-white/40 opacity-50"></div>
        <div className="absolute top-[-50%] left-[-60%] aspect-square w-[1310px] rounded-full border border-white/40 opacity-50">
          <Image
            src={"/assets/images/about/usdt.png"}
            alt=""
            width={32}
            height={32}
            className="absolute top-[31%] right-6.5"
          />
        </div>
        <div className="absolute top-[-50%] left-[15%] aspect-square w-[1710px] rounded-full border border-white/40 opacity-50">
          <Image
            src={"/assets/images/about/eth.png"}
            alt=""
            width={32}
            height={32}
            className="absolute top-[36%] left-3.5"
          />
        </div>
        <div className="absolute top-[-95%] right-[15%] aspect-square w-[1710px] rounded-full border border-white/40 opacity-50">
          <Image
            src={"/assets/images/about/bnb.png"}
            alt=""
            width={32}
            height={32}
            className="absolute top-[44%] -right-3"
          />
        </div>
        <div className="absolute bottom-[-0%] left-1/2 aspect-square h-2/3 -translate-x-1/2 rounded-full border border-[#FF5C00] opacity-50 lg:-bottom-[70%] lg:h-[800px] lg:w-[800px]">
          <Image
            src={"/assets/images/about/SHIB.png"}
            alt=""
            width={32}
            height={32}
            className="absolute top-[26%] right-6"
          />
        </div>
      </div>

      {/* ---gradient--- */}
      <div className="absolute top-0 left-0 z-2 h-full w-screen bg-linear-to-t from-[#09090B] to-[#09090B]/0"></div>

      {/* Content: moves slightly against the scroll */}
      <div
        data-parallax="-40"
        className="parallax-layer relative z-10 mx-auto flex w-full flex-col items-center justify-center px-6 lg:max-w-[1072px] lg:px-4"
      >
        <div className="absolute top-0 h-[100px] w-[100px] rounded-full border bg-[#FF5C00] blur-2xl"></div>
        <div className="absolute top-0 h-[90px] w-[90px] rounded-full border bg-white mix-blend-overlay blur-3xl"></div>
        <Image
          src={"/assets/images/about/narbit-logo.webp"}
          width={100}
          height={100}
          alt="narbit-logo"
          className="relative"
        />
        <div className="mt-2 translate-x-1 tracking-[6px] text-white">
          NARBIT
        </div>
        <h1 className="mt-20 w-full text-center text-2xl font-bold text-white lg:mt-9 lg:max-w-[490px] lg:text-3xl">
          ناربیت، پلتفرمی برای دسترسی ساده و امن به دنیای رمز ارزها
        </h1>
        <p className="mt-4 text-sm font-medium text-white">
          دروازه‌ای برای یک دنیای بدون مرز
        </p>
      </div>
    </section>
  );
};

export default AboutHeroSection;
