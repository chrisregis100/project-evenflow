import { Button } from "@/components/ui/button";
import {
  ArrowRightIcon,
  StarIcon,
  TicketIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";

const AfricanPattern = () => (
  <svg
    className="absolute inset-0 h-full w-full opacity-[0.07]"
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <pattern
        id="african-geo"
        x="0"
        y="0"
        width="60"
        height="60"
        patternUnits="userSpaceOnUse"
      >
        <polygon
          points="30,4 56,20 56,40 30,56 4,40 4,20"
          fill="none"
          stroke="white"
          strokeWidth="1.5"
        />
        <polygon
          points="30,14 46,24 46,36 30,46 14,36 14,24"
          fill="none"
          stroke="white"
          strokeWidth="1"
        />
        <circle cx="30" cy="30" r="3" fill="white" />
        <line x1="0" y1="0" x2="4" y2="20" stroke="white" strokeWidth="0.8" />
        <line x1="60" y1="0" x2="56" y2="20" stroke="white" strokeWidth="0.8" />
        <line x1="0" y1="60" x2="4" y2="40" stroke="white" strokeWidth="0.8" />
        <line
          x1="60"
          y1="60"
          x2="56"
          y2="40"
          stroke="white"
          strokeWidth="0.8"
        />
      </pattern>
      <pattern
        id="african-zigzag"
        x="0"
        y="0"
        width="40"
        height="16"
        patternUnits="userSpaceOnUse"
        patternTransform="translate(0,44)"
      >
        <polyline
          points="0,8 10,0 20,8 30,0 40,8"
          fill="none"
          stroke="white"
          strokeWidth="1.2"
        />
        <polyline
          points="0,16 10,8 20,16 30,8 40,16"
          fill="none"
          stroke="white"
          strokeWidth="0.8"
        />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#african-geo)" />
    <rect width="100%" height="100%" fill="url(#african-zigzag)" />
  </svg>
);

const stats = [
  { icon: TicketIcon, value: "1 000+", label: "Événements" },
  { icon: StarIcon, value: "50 000+", label: "Tickets vendus" },
  { icon: UserGroupIcon, value: "200+", label: "Organisateurs" },
];

export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #C2410C 0%, #F97316 45%, #FBBF24 100%)",
        minHeight: "calc(100vh - 4rem)",
      }}
      aria-label="Section héro"
    >
      <AfricanPattern />

      <div
        className="absolute inset-0 bg-linear-to-b from-black/10 via-transparent to-black/20"
        aria-hidden="true"
      />

      <div className="relative z-10 container mx-auto flex flex-col items-center justify-center px-4 py-20 text-center md:py-32">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm mb-6 border border-white/30">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
          </span>
          La billetterie de référence en Afrique
        </div>

        <h1
          className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl max-w-4xl leading-[1.1]"
          style={{ fontFamily: "var(--font-sora)" }}
        >
          Découvrez les meilleurs{" "}
          <span className="relative inline-block">
            <span className="relative z-10">événements</span>
            <span
              className="absolute bottom-1 left-0 w-full h-3 z-0 opacity-30 rounded"
              style={{ background: "#0B0B0F" }}
              aria-hidden="true"
            />
          </span>{" "}
          près de chez vous
        </h1>

        <p className="mt-6 text-lg text-white/90 max-w-2xl leading-relaxed sm:text-xl">
          Achetez vos tickets en toute sécurité et profitez d&apos;expériences
          inoubliables. Musique, festivals, conférences et bien plus encore.
        </p>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:gap-4">
          <Button
            size="lg"
            className="h-12 px-8 text-base bg-white text-[#C2410C] hover:bg-[#FEF3C7] border-transparent font-semibold shadow-lg shadow-black/20 transition-all hover:scale-105"
            render={
              <Link
                href="#events"
                aria-label="Explorer les événements disponibles"
              />
            }
          >
            Explorer les événements
            <ArrowRightIcon className="ml-2 size-5" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-12 px-8 text-base border-white/50 bg-white/10 text-white hover:bg-white/20 hover:border-white backdrop-blur-sm font-semibold"
            render={<Link href="/register" />}
          >
            Organiser un événement
          </Button>
        </div>

        <div className="mt-16 grid grid-cols-3 gap-8 md:gap-16">
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm mb-1">
                <Icon className="size-5 text-white" />
              </div>
              <span
                className="text-2xl font-bold text-white sm:text-3xl"
                style={{ fontFamily: "var(--font-sora)" }}
              >
                {value}
              </span>
              <span className="text-xs text-white/80 font-medium uppercase tracking-wider">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0" aria-hidden="true">
        <svg
          viewBox="0 0 1440 60"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
        >
          <path
            d="M0 60L1440 60L1440 0C1200 45 900 60 720 55C540 50 240 20 0 0L0 60Z"
            fill="white"
          />
        </svg>
      </div>
    </section>
  );
}
