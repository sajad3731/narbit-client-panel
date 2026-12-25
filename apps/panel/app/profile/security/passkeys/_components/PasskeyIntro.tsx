"use client";

/**
 * First run: no passkeys yet. Explains what a passkey is before asking for
 * anything, so the empty state is the pitch instead of a dead end.
 *
 * Nothing here stretches to the viewport: the CTA sits right under the pitch
 * (the profile layout has no header or bottom nav on mobile, so a stretched
 * column only left a gap above the button). On lg the hero and the benefits
 * sit side by side, hero on the start side.
 */

import React, { Fragment } from "react";
import {
  Button,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@narbit/uikit";
import { Fingerprint, KeyRound, ShieldCheck, Zap } from "lucide-react";
import { passkeyMessages as m } from "@/lib/passkey";

const BENEFITS = [
  {
    key: "biometric",
    icon: Fingerprint,
    title: m.hero.biometricTitle,
    description: m.hero.biometricDescription,
  },
  {
    key: "phishing",
    icon: ShieldCheck,
    title: m.hero.phishingTitle,
    description: m.hero.phishingDescription,
  },
  {
    key: "fast",
    icon: Zap,
    title: m.hero.fastTitle,
    description: m.hero.fastDescription,
  },
] as const;

interface PasskeyIntroProps {
  onCreate: () => void;
  disabled?: boolean;
}

export function PasskeyIntro({ onCreate, disabled }: PasskeyIntroProps) {
  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-center lg:gap-10">
      {/* overflow-hidden keeps the glow inside this block; its radius beyond
          the icon tile (32px) equals the padding, so nothing is cut. */}
      <div className="relative flex flex-col items-center overflow-hidden pt-8 text-center lg:items-start lg:ps-8 lg:text-start">
        <div className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-1/2 size-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,92,0,0.2),transparent)]"
          />
          <div className="relative flex size-16 items-center justify-center rounded-2xl bg-orange-500/10">
            <KeyRound
              className="size-8 text-orange-600"
              strokeWidth={1.5}
              aria-hidden
            />
          </div>
        </div>
        <h1 className="relative mt-4 text-xl font-bold tracking-[-0.6px] text-foreground lg:text-2xl">
          {m.hero.title}
        </h1>
        <p className="relative mt-2 max-w-[300px] text-sm leading-6 text-muted-foreground">
          {m.hero.description}
        </p>

        <Button
          type="button"
          size="lg"
          className="relative mt-6 h-12 w-full text-base font-semibold lg:max-w-[300px]"
          onClick={onCreate}
          disabled={disabled}
          data-attr="profile-security-passkey-btn-open-enroll"
          id="profile-security-passkey-btn-open-enroll"
        >
          {m.hero.cta}
        </Button>
        <p className="relative mt-3 text-xs leading-5 text-muted-foreground">
          {m.hero.hint}
        </p>
      </div>

      <ItemGroup className="rounded-2xl border border-border/60 bg-card">
        {BENEFITS.map(({ key, icon: Icon, title, description }, index) => (
          <Fragment key={key}>
            {index > 0 && <ItemSeparator className="bg-border/60" />}
            <Item role="listitem" size="sm" className="flex-nowrap gap-3">
              <ItemMedia className="rounded-full bg-muted p-2">
                <Icon className="size-4 text-muted-foreground" aria-hidden />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="font-bold">{title}</ItemTitle>
                <ItemDescription className="line-clamp-none text-xs leading-5 text-pretty">
                  {description}
                </ItemDescription>
              </ItemContent>
            </Item>
          </Fragment>
        ))}
      </ItemGroup>
    </div>
  );
}
