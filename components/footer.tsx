"use client";

import { siteConfig } from "@/lib/site-config";
import { AnimatedGradientText } from "@/components/ui/animated-gradient-text";
import Link from "next/link";
import Image from "next/image";
import { IconRenderer } from "./icon-renderer";

export function Footer() {
  return (
    <footer className="py-12 border-t bg-background">
      <div className="container px-4 md:px-6 mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              {siteConfig.appIcon && (
                <div className="relative h-7 w-7 overflow-hidden rounded-[25%] border border-border">
                  <Image
                    src={siteConfig.appIcon}
                    alt={siteConfig.name}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <AnimatedGradientText
                colorFrom="#FFE600"
                colorTo="#FF4D2E"
                className="text-xl font-bold"
              >
                {siteConfig.name}
              </AnimatedGradientText>
            </Link>
            <p className="text-muted-foreground max-w-[340px] text-sm leading-relaxed">
              {siteConfig.footer.tagline}
            </p>
          </div>

          <div className="flex flex-col space-y-3">
            <h4 className="font-bold text-sm">Legal</h4>
            {siteConfig.footer.links.map((link, idx) => (
              <Link
                key={idx}
                href={link.href}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex space-x-6">
            {siteConfig.footer.socials.map((social, idx) => (
              <Link
                key={idx}
                href={social.link}
                target="_blank"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <IconRenderer name={social.icon} className="h-5 w-5" />
              </Link>
            ))}
          </div>
        </div>

        <div className="pt-8 border-t text-center text-sm text-muted-foreground">
          {siteConfig.footer.copyright}
        </div>
      </div>
    </footer>
  );
}
