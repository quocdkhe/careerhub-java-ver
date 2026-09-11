"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  imageClassName?: string;
  textClassName?: string;
  showText?: boolean;
  href?: string;
}

export function Logo({
  className,
  imageClassName,
  textClassName,
  showText = true,
  href = "/",
}: LogoProps) {
  const content = (
    <div className={cn("flex items-center gap-2 font-semibold", className)}>
      <span
        role="img"
        aria-label="CareerHub Logo"
        className={cn(
          "h-9 aspect-[1149/1368] shrink-0 bg-current [mask-image:url(/logo.svg)] [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] [-webkit-mask-image:url(/logo.svg)] [-webkit-mask-position:center] [-webkit-mask-repeat:no-repeat] [-webkit-mask-size:contain]",
          imageClassName
        )}
      />
      {showText && (
        <span className={cn("text-lg font-bold tracking-tight", textClassName)}>
          CareerHub
        </span>
      )}
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
