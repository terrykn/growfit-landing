"use client";

import { siteConfig } from "@/lib/site-config";
import { NumberTicker } from "@/components/ui/number-ticker";
import { BlurFade } from "@/components/ui/blur-fade";
import { Ripple } from "@/components/ui/ripple";
import { AuroraText } from "@/components/ui/aurora-text";
import Link from "next/link";
import Image from "next/image";
import { InteractiveHoverButton } from "./ui/interactive-hover-button";
import { Backlight } from "./ui/backlight";
import { FaApple, FaGooglePlay } from "react-icons/fa";

export function Hero() {
  const isExternalApple = siteConfig.hero.appleLink.startsWith("http");

  return (
    <section
      id="hero"
      className="relative flex flex-col items-center justify-center pt-12 pb-24 overflow-hidden min-h-[90vh]"
    >
      <div className="container px-4 md:px-6 flex flex-col items-center text-center space-y-6 relative z-10">
        <BlurFade delay={0.05}>
          {siteConfig.appIcon && (
            <Backlight className="mb-4 mx-auto">
              <div className="relative h-18 w-18 md:h-22 md:w-22 overflow-hidden rounded-[25%] border border-muted shadow-2xl">
                <Image
                  src={siteConfig.appIcon}
                  alt={`${siteConfig.name} Icon`}
                  fill
                  className="object-cover"
                />
              </div>
            </Backlight>
          )}
        </BlurFade>

        <BlurFade delay={0.1}>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter max-w-4xl">
            <AuroraText colors={["#FFE600", "#FF9500", "#FF4D2E", "#FF2A5F"]}>
              {siteConfig.hero.headline}
            </AuroraText>
          </h1>
        </BlurFade>

        <BlurFade delay={0.2}>
          <p className="text-lg md:text-xl text-muted-foreground max-w-[700px]">
            {siteConfig.hero.subheadline}
          </p>
        </BlurFade>

        <BlurFade delay={0.3}>
          <div className="flex flex-col items-center space-y-6">
            <div className="flex flex-wrap justify-center gap-4">
              {siteConfig.hero.showApple && (
                <Link
                  href={siteConfig.hero.appleLink}
                  target={isExternalApple ? "_blank" : undefined}
                >
                  <InteractiveHoverButton className="px-6">
                    <div className="flex items-center gap-2">
                      <FaApple className="h-5 w-5 fill-current" />
                      <span>Download on iOS</span>
                    </div>
                  </InteractiveHoverButton>
                </Link>
              )}
              {siteConfig.hero.showAndroid && (
                <Link href={siteConfig.hero.androidLink} target="_blank">
                  <InteractiveHoverButton className="px-6">
                    <div className="flex items-center gap-2">
                      <FaGooglePlay className="h-5 w-5 fill-current" />
                      <span>Google Play</span>
                    </div>
                  </InteractiveHoverButton>
                </Link>
              )}
              {siteConfig.hero.showWaitlist && (
                <Link href={`#${siteConfig.waitlist.anchor}`}>
                  <InteractiveHoverButton className="px-6">
                    {siteConfig.hero.cta}
                  </InteractiveHoverButton>
                </Link>
              )}
            </div>
            {siteConfig.hero.showCount === "waitlist" && (
              <p className="text-sm text-muted-foreground">
                <span className="font-bold text-foreground">
                  <NumberTicker value={siteConfig.hero.waitlistCount} />
                </span>{" "}
                people already waiting
              </p>
            )}
            {siteConfig.hero.showCount === "users" && (
              <p className="text-sm text-muted-foreground">
                Trusted by{" "}
                <span className="font-bold text-foreground">
                  <NumberTicker value={siteConfig.hero.userCount} />+
                </span>{" "}
                {siteConfig.hero.userCountLabel}
              </p>
            )}
          </div>
        </BlurFade>

        <BlurFade delay={0.4} className="w-full pt-8 md:pt-12">
          <div className="relative flex justify-center items-center min-h-[420px] md:min-h-[520px]">
            {/* Ripple Background behind primary mockup */}
            <div className="absolute inset-0 flex items-center justify-center -z-10 opacity-20">
              <Ripple />
            </div>

            {/* Triple App Store Screenshot Showcase */}
            <div className="relative flex items-center justify-center gap-2 md:gap-8">
              {/* Left Card */}
              <div className="w-40 sm:w-48 md:w-56 -rotate-[8deg] translate-x-6 md:translate-x-8 translate-y-8 transition-transform duration-500 hover:-translate-y-1 hover:z-20">
                <div className="overflow-hidden rounded-[2rem] border border-black/10 dark:border-white/15 bg-white shadow-2xl">
                  <img
                    src={siteConfig.hero.secondaryScreenshot}
                    alt="GrowFit macro logging and AI photo meal scanning"
                    className="block w-full h-auto"
                  />
                </div>
              </div>

              {/* Center Card (Primary) */}
              <div className="w-52 sm:w-60 md:w-68 z-10 transition-transform duration-500 hover:-translate-y-2">
                <div className="overflow-hidden rounded-[2.25rem] border border-black/10 dark:border-white/20 bg-white shadow-[0_25px_70px_-15px_rgba(0,0,0,0.5)]">
                  <img
                    src={siteConfig.hero.primaryScreenshot}
                    alt="GrowFit Today dashboard showing calories, protein, and workout"
                    className="block w-full h-auto"
                  />
                </div>
              </div>

              {/* Right Card */}
              <div className="w-40 sm:w-48 md:w-56 rotate-[8deg] -translate-x-6 md:-translate-x-8 translate-y-8 transition-transform duration-500 hover:-translate-y-1 hover:z-20">
                <div className="overflow-hidden rounded-[2rem] border border-black/10 dark:border-white/15 bg-white shadow-2xl">
                  <img
                    src={siteConfig.hero.tertiaryScreenshot}
                    alt="GrowFit active workout logging and exercise progress"
                    className="block w-full h-auto"
                  />
                </div>
              </div>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
