import type { ReactNode } from "react";

type StorySectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export function StorySection({
  title,
  description,
  children,
}: StorySectionProps) {
  return (
    <section className="space-y-4 rounded-2xl p-6 shadow-sm backdrop-blur border border-border/50 bg-card/50">
      <div>
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        {description ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function StoryGrid({ children }: { children: ReactNode }) {
  return <div className="gap-6 lg:grid-cols-2 grid">{children}</div>;
}
