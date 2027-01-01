"use client";

import React from "react";
import { siteConfig } from "@/lib/site-config";
import { MagicCard } from "@/components/ui/magic-card";
import { InteractiveHoverButton } from "./ui/interactive-hover-button";
import { BlurFade } from "@/components/ui/blur-fade";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import Link from "next/link";

export function Pricing() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const ctaHref = siteConfig.hero.showWaitlist
    ? `#${siteConfig.waitlist.anchor}`
    : "#hero";

  return (
    <section id="pricing" className="py-24 bg-background">
      <div className="container px-4 md:px-6 mx-auto">
        <BlurFade inView>
          <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
              {siteConfig.pricing.title}
            </h2>
            <p className="text-muted-foreground text-lg max-w-[660px]">
              {siteConfig.pricing.subtitle}
            </p>
          </div>
        </BlurFade>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
          {siteConfig.pricing.tiers.map((tier, idx) => (
            <BlurFade key={idx} inView delay={0.15 + idx * 0.1} className="h-full">
              <MagicCard
                className={cn(
                  "relative h-full border-border rounded-3xl transition-all duration-300 justify-between",
                  tier.highlighted && "border-transparent shadow-2xl md:scale-[1.03] z-10"
                )}
                gradientColor={mounted && resolvedTheme === "dark" ? "#262626" : "#D9D9D955"}
                borderGradient={tier.highlighted}
                gradientFrom={
                  tier.highlighted
                    ? mounted && resolvedTheme === "dark"
                      ? "#ffffff"
                      : "#09090b"
                    : undefined
                }
                gradientTo={tier.highlighted ? "#71717a" : undefined}
              >
                <div className="flex flex-col h-full p-8">
                  {/* TOP SECTION: Name, Price, Description */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="text-2xl font-bold">{tier.name}</h3>
                      {tier.highlighted && (
                        <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                          Best Value
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl font-bold tracking-tight">
                        {tier.price}
                      </span>
                      {tier.period && (
                        <span className="text-muted-foreground text-sm font-medium">
                          {tier.period}
                        </span>
                      )}
                    </div>
                    {tier.billingNote && (
                      <p className="text-xs font-medium text-muted-foreground mt-1.5">
                        {tier.billingNote}
                      </p>
                    )}
                    <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
                      {tier.description}
                    </p>
                  </div>

                  {/* MIDDLE SECTION: Features */}
                  <div className="flex-grow space-y-3.5 mb-8">
                    {tier.features.map((feature, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-3">
                        <div className="mt-0.5 h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <Check className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-sm leading-snug">{feature}</span>
                      </div>
                    ))}
                  </div>

                  {/* BOTTOM SECTION: CTA Button */}
                  <Link href={ctaHref} className="w-full mt-auto">
                    {tier.highlighted ? (
                      <div className="flex justify-center w-full">
                        <InteractiveHoverButton className="w-full py-3.5 text-base">
                          {tier.cta}
                        </InteractiveHoverButton>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="w-full py-3 px-4 rounded-xl border border-border bg-card text-foreground font-bold hover:bg-muted transition-colors cursor-pointer"
                      >
                        {tier.cta}
                      </button>
                    )}
                  </Link>
                </div>
              </MagicCard>
            </BlurFade>
          ))}
        </div>
      </div>
    </section>
  );
}
