"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@narbit/uikit";
import type { Dictionary } from "@narbit/i18n";
import { Zap, Shield, TrendingUp, Headphones } from "lucide-react";

interface FeaturesSectionProps {
  dictionary: Dictionary;
}

const featureIcons = {
  fast: Zap,
  secure: Shield,
  scalable: TrendingUp,
  support: Headphones,
};

export function FeaturesSection({ dictionary }: FeaturesSectionProps) {
  const features = dictionary.features as Record<string, unknown>;
  const items = features?.items as Record<
    string,
    { title: string; description: string }
  >;

  return (
    <section className="bg-muted/30 py-20">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">
            {features?.title as string}
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            {features?.subtitle as string}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {Object.entries(items || {}).map(([key, feature]) => {
            const Icon = featureIcons[key as keyof typeof featureIcons] || Zap;

            return (
              <Card
                key={key}
                className="border-0 shadow-lg transition-shadow hover:shadow-xl"
              >
                <CardHeader>
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
