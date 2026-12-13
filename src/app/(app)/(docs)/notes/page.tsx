import type { Metadata } from "next";
import Link from "next/link";

import { ComponentIcon } from "@/components/icons";
import { ComponentCommand } from "@/components/snippets-command";
import { StripedSeparator } from "@/components/striped-separator";
import { getAllSnippets } from "@/features/snippets/data/snippets";
import { cn } from "@/lib/utils";
import { components } from "@/registry/registry-components";

export const metadata: Metadata = {
  title: "Notes",
  description:
    "My personal stash of data science components & code snippets that make my life easier. They're simple and reusable. Feel free to copy, tweak, and use them as you like.",
};

export default function NotesPage() {
  const snippets = getAllSnippets();

  return (
    <div className="min-h-svh">
      <div className="screen-line-after px-2 sm:px-4">
        <h1 className="text-2xl font-semibold sm:text-3xl">Notes</h1>
      </div>

      <div className="p-2 sm:p-4">
        <p className="font-mono text-sm text-balance text-muted-foreground">
          {metadata.description}
        </p>
        <p className="mt-2 font-mono text-sm italic text-muted-foreground/70">
          *Some components & snippets written by me, some are from the internet
          (Thanks to the open source community).
        </p>
      </div>

      <div className="px-2 pb-0 sm:px-4">
        <ComponentCommand />
      </div>

      <StripedSeparator />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
        {/* Registry Components */}
        {components.map((component, i) => (
          <Link
            key={component.name}
            href={`/notes/${component.name}`}
            className={cn(
              "group flex items-center gap-2.5 border-b border-edge bg-background/50 px-2.5 py-2 transition-colors hover:bg-muted/50 sm:px-3 sm:py-2.5",
              i % 2 === 0 ? "sm:max-md:border-r" : "",
              i % 3 !== 2 ? "md:border-r" : "",
            )}
          >
            <div className="flex size-6 shrink-0 items-center justify-center rounded-md border border-edge bg-background/50 text-muted-foreground transition-colors group-hover:border-foreground/20 group-hover:text-foreground">
              <ComponentIcon variant={component.name} className="size-3.5" />
            </div>
            <span className="truncate text-xs sm:text-[13px] font-medium text-foreground/85 transition-colors group-hover:text-foreground">
              {component.title}
            </span>
          </Link>
        ))}

        {/* Snippets */}
        {snippets.map((snippet, i) => {
          const totalIndex = i + components.length;
          return (
            <Link
              key={snippet.slug}
              href={`/notes/${snippet.slug}`}
              className={cn(
                "group flex items-center gap-2.5 border-b border-edge bg-background/50 px-2.5 py-2 transition-colors hover:bg-muted/50 sm:px-3 sm:py-2.5",
                // Continue the parity check from the previous list
                totalIndex % 2 === 0 ? "sm:max-md:border-r" : "",
                totalIndex % 3 !== 2 ? "md:border-r" : "",
              )}
            >
              <div className="flex size-6 shrink-0 items-center justify-center rounded-md border border-edge bg-background/50 text-muted-foreground transition-colors group-hover:border-foreground/20 group-hover:text-foreground">
                <ComponentIcon variant={snippet.slug} className="size-3.5" />
              </div>
              <div className="flex min-w-0 flex-1 items-center justify-between">
                <span className="truncate text-xs sm:text-[13px] font-medium text-foreground/85 transition-colors group-hover:text-foreground">
                  {snippet.metadata.title}
                </span>
              </div>
            </Link>
          );
        })}

        {/* Fill empty grid cell to complete the 2-column row on tablet */}
        {(components.length + snippets.length) % 2 !== 0 && (
          <div className="hidden border-b border-edge sm:block md:hidden" />
        )}

        {/* Fill empty grid cells to complete the 3-column row */}
        {Array.from({
          length: (3 - ((components.length + snippets.length) % 3)) % 3,
        }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className={cn(
              "hidden border-b border-edge md:block",
              (components.length + snippets.length + i) % 3 !== 2
                ? "md:border-r"
                : "",
            )}
          />
        ))}
      </div>

      <div className="h-12 sm:h-20" />
    </div>
  );
}
