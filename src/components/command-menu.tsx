"use client";

import { useCommandState } from "cmdk";
import type { LucideProps } from "lucide-react";
import {
  BookmarkIcon,
  BookOpenIcon,
  BoxIcon,
  BracesIcon,
  BriefcaseBusinessIcon,
  CornerDownLeftIcon,
  DownloadIcon,
  FileTextIcon,
  HeartIcon,
  LayersIcon,
  MailIcon,
  MoonStarIcon,
  NewspaperIcon,
  QuoteIcon,
  RssIcon,
  ShieldCheckIcon,
  SunMediumIcon,
  TextIcon,
  TextInitialIcon,
  TriangleDashedIcon,
  TypeIcon,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { toast } from "sonner";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { META_THEME_COLORS } from "@/config/site";
import type { Post } from "@/features/blog/types/post";
import { BOOKS } from "@/features/books/data/books";
import { BOOKMARKS } from "@/features/portfolio/data/bookmarks";
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links";
import type { Snippet } from "@/features/snippets/types/snippet";
import { useMetaColor } from "@/hooks/use-meta-color";
import { useSound } from "@/hooks/use-sound";
import { trackEvent } from "@/lib/events";
import { copyText } from "@/utils/copy";

import { ComponentIcon, Icons } from "./icons";
import { getMarkSVG, NSRMark } from "./nsr-mark";
import { getWordmarkSVG } from "./nsr-wordmark";
import { Button } from "./ui/button";
import { Kbd, KbdGroup } from "./ui/kbd";
import { Separator } from "./ui/separator";

type CommandLinkItem = {
  title: string;
  href: string;

  icon?: React.ComponentType<LucideProps>;
  iconImage?: string;
  keywords?: string[];
  openInNewTab?: boolean;
};

const MENU_LINKS: CommandLinkItem[] = [
  {
    title: "Home",
    href: "/",
    icon: NSRMark,
  },
  {
    title: "About",
    href: "/about",
    icon: TextInitialIcon,
  },
  {
    title: "Bookmarks",
    href: "/bookmarks",
    icon: BookmarkIcon,
  },
  {
    title: "Notes",
    href: "/notes",
    icon: BracesIcon,
    keywords: ["snippets", "notes", "code"],
  },
  {
    title: "Blog",
    href: "/blog",
    icon: NewspaperIcon,
  },
  {
    title: "Books",
    href: "/books",
    icon: BookOpenIcon,
    keywords: ["books", "reading", "read", "library", "shelf"],
  },
  {
    title: "Sponsors",
    href: "/sponsors",
    icon: HeartIcon,
  },
  {
    title: "Contact",
    href: "/contact",
    icon: MailIcon,
  },
];

const PORTFOLIO_LINKS: CommandLinkItem[] = [
  {
    title: "Testimonials",
    href: "/testimonials",
    icon: QuoteIcon,
  },
  {
    title: "Tech Stack",
    href: "/#stack",
    icon: LayersIcon,
  },
  {
    title: "Experience",
    href: "/#experience",
    icon: BriefcaseBusinessIcon,
  },
  {
    title: "Projects",
    href: "/#projects",
    icon: BoxIcon,
  },
  {
    title: "Certifications",
    href: "/certifications",
    icon: ShieldCheckIcon,
  },
  {
    title: "Download vCard",
    href: "/vcard",
    icon: DownloadIcon,
  },
];

const SOCIAL_LINK_ITEMS: CommandLinkItem[] = SOCIAL_LINKS.map((item) => {
  const iconName = item.icon as keyof typeof Icons;
  const IconComponent = Icons[iconName];
  return {
    title: item.title,
    href: item.href,
    icon: IconComponent,
    openInNewTab: true,
  };
});

const OTHER_LINK_ITEMS: CommandLinkItem[] = [
  {
    title: "index.md",
    href: "/index.md",
    icon: FileTextIcon,
    openInNewTab: true,
  },
  {
    title: "llms.txt",
    href: "/llms.txt",
    icon: FileTextIcon,
    openInNewTab: true,
  },
  {
    title: "RSS Feed",
    href: "/rss",
    icon: RssIcon,
    openInNewTab: true,
  },
];

export function CommandMenu({
  posts,
  snippets,
}: {
  posts: Post[];
  snippets: Snippet[];
}) {
  const router = useRouter();

  const { setTheme, resolvedTheme } = useTheme();
  const { setMetaColor } = useMetaColor();

  const [open, setOpen] = useState(false);

  const playClick = useSound("/audio/ui-sounds/click.wav");

  useHotkeys("mod+k, slash", (e) => {
    e.preventDefault();

    setOpen((open) => {
      if (!open) {
        trackEvent({
          name: "open_command_menu",
          properties: {
            method: "keyboard",
            key: e.key === "/" ? "/" : e.metaKey ? "cmd+k" : "ctrl+k",
          },
        });
      }
      return !open;
    });
  });

  const handleOpenLink = useCallback(
    (href: string, openInNewTab = false) => {
      setOpen(false);

      trackEvent({
        name: "command_menu_action",
        properties: {
          action: "navigate",
          href: href,
          open_in_new_tab: openInNewTab,
        },
      });

      if (openInNewTab) {
        window.open(href, "_blank", "noopener");
      } else {
        router.push(href);
      }
    },
    [router],
  );

  const handleCopyText = useCallback((text: string, message: string) => {
    setOpen(false);

    trackEvent({
      name: "command_menu_action",
      properties: {
        action: "copy",
        text: text,
      },
    });

    copyText(text);
    toast.success(message);
  }, []);

  const createThemeHandler = useCallback(
    (theme: "light" | "dark" | "system") => () => {
      setOpen(false);
      playClick(0.5);

      trackEvent({
        name: "command_menu_action",
        properties: {
          action: "change_theme",
          theme: theme,
        },
      });

      setTheme(theme);
      if (theme === "system") {
        const prefersDark = window.matchMedia(
          "(prefers-color-scheme: dark)",
        ).matches;
        setMetaColor(
          prefersDark ? META_THEME_COLORS.dark : META_THEME_COLORS.light,
        );
      } else {
        setMetaColor(META_THEME_COLORS[theme]);
      }
    },
    [playClick, setMetaColor, setTheme],
  );

  const { componentLinks, blogLinks } = useMemo(
    () => ({
      componentLinks: posts
        .filter((post) => post.metadata?.category === "snippets")
        .sort((a, b) =>
          a.metadata.title.localeCompare(b.metadata.title, "en", {
            sensitivity: "base",
          }),
        )
        .map(postToCommandLinkItem),
      blogLinks: posts
        .filter((post) => post.metadata?.category !== "snippets")
        .map(postToCommandLinkItem),
    }),
    [posts],
  );

  const snippetLinks = useMemo(
    () =>
      snippets.map((s) => ({
        title: s.metadata.title,
        href: `/notes/${s.slug}`,
        keywords: ["snippet", "notes", s.metadata.language],
        icon: (props: React.ComponentProps<"svg">) => (
          <ComponentIcon variant={s.slug} {...props} />
        ),
      })),
    [snippets],
  );

  const bookmarkLinks = useMemo(
    () =>
      BOOKMARKS.map((b) => ({
        title: b.title,
        href: b.url,
        keywords: ["bookmark", b.category, b.author].filter(
          (k): k is string => !!k,
        ),
        icon: BookmarkIcon,
        openInNewTab: true,
      })),
    [],
  );

  const bookLinks = useMemo(
    () =>
      BOOKS.map((b) => ({
        title: `${b.title} — ${b.author}`,
        href: `/books#${encodeURIComponent(b.title)}`,
        keywords: [
          "book",
          "books",
          b.title,
          b.author,
          b.status,
          b.subtitle ?? "",
        ].filter(Boolean),
        icon: BookOpenIcon,
      })),
    [],
  );

  return (
    <>
      <Button
        variant="ghost"
        className="h-7 sm:h-7.5 gap-1.5 rounded-md px-1.5 sm:px-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground select-none inline-flex items-center shrink-0 cursor-pointer"
        onClick={() => {
          setOpen(true);
          trackEvent({
            name: "open_command_menu",
            properties: {
              method: "click",
            },
          });
        }}
      >
        <Icons.search className="size-3.5 sm:size-4 shrink-0" aria-hidden />

        <KbdGroup className="hidden sm:in-[.os-macos_&]:flex">
          <Kbd className="w-4 min-w-4 text-[10px] px-1 py-0 h-4">⌘</Kbd>
          <Kbd className="w-4 min-w-4 text-[10px] px-1 py-0 h-4">K</Kbd>
        </KbdGroup>

        <KbdGroup className="hidden sm:not-[.os-macos_&]:flex">
          <Kbd className="text-[10px] px-1 py-0 h-4">Ctrl</Kbd>
          <Kbd className="w-4 min-w-4 text-[10px] px-1 py-0 h-4">K</Kbd>
        </KbdGroup>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandMenuInput />

        <CommandList className="min-h-80 supports-timeline-scroll:scroll-fade-effect-y">
          <CommandEmpty>No results found.</CommandEmpty>

          <CommandLinkGroup
            heading="Menu"
            links={MENU_LINKS}
            onLinkSelect={handleOpenLink}
          />

          <CommandLinkGroup
            heading="Portfolio"
            links={PORTFOLIO_LINKS}
            onLinkSelect={handleOpenLink}
          />

          <CommandLinkGroup
            heading="Notes"
            links={[...componentLinks, ...snippetLinks]}
            fallbackIcon={BracesIcon}
            onLinkSelect={handleOpenLink}
          />

          <CommandLinkGroup
            heading="Blog"
            links={blogLinks}
            fallbackIcon={TextIcon}
            onLinkSelect={handleOpenLink}
          />

          <CommandLinkGroup
            heading="Bookmarks"
            links={bookmarkLinks}
            onLinkSelect={handleOpenLink}
          />

          <CommandLinkGroup
            heading="Books"
            links={bookLinks}
            fallbackIcon={BookOpenIcon}
            onLinkSelect={handleOpenLink}
          />

          <CommandLinkGroup
            heading="Social Links"
            links={SOCIAL_LINK_ITEMS}
            onLinkSelect={handleOpenLink}
          />

          <CommandGroup heading="Brand Assets">
            <CommandItem
              onSelect={() => {
                handleCopyText(
                  getMarkSVG(resolvedTheme === "light" ? "#000" : "#fff"),
                  "Copied Mark as SVG",
                );
              }}
            >
              <NSRMark />
              Copy Mark as SVG
            </CommandItem>

            <CommandItem
              onSelect={() => {
                handleCopyText(
                  getWordmarkSVG(resolvedTheme === "light" ? "#000" : "#fff"),
                  "Copied Logotype as SVG",
                );
              }}
            >
              <TypeIcon />
              Copy Logotype as SVG
            </CommandItem>

            <CommandItem onSelect={() => handleOpenLink("/blog/nsrawat-brand")}>
              <TriangleDashedIcon />
              Brand Guidelines
            </CommandItem>

            <CommandItem asChild>
              <a href="https://nsrawat.in/nsrawat-brand.zip" download>
                <DownloadIcon />
                Download Brand Assets
              </a>
            </CommandItem>
          </CommandGroup>

          <CommandGroup heading="Theme">
            <CommandItem
              keywords={["theme"]}
              onSelect={createThemeHandler("light")}
            >
              <SunMediumIcon />
              Light
            </CommandItem>
            <CommandItem
              keywords={["theme"]}
              onSelect={createThemeHandler("dark")}
            >
              <MoonStarIcon />
              Dark
            </CommandItem>
            <CommandItem
              keywords={["theme"]}
              onSelect={createThemeHandler("system")}
            >
              <Icons.contrast />
              Auto
            </CommandItem>
          </CommandGroup>

          <CommandLinkGroup
            heading="Other"
            links={OTHER_LINK_ITEMS}
            onLinkSelect={handleOpenLink}
          />
        </CommandList>

        <CommandMenuFooter />
      </CommandDialog>
    </>
  );
}

function CommandMenuInput() {
  const [searchValue, setSearchValue] = useState("");

  useEffect(() => {
    if (searchValue.length >= 2) {
      const timeoutId = setTimeout(() => {
        trackEvent({
          name: "command_menu_search",
          properties: {
            query: searchValue,
            query_length: searchValue.length,
          },
        });
      }, 500);

      return () => clearTimeout(timeoutId);
    }
  }, [searchValue]);

  return (
    <CommandInput
      placeholder="Type a command or search..."
      value={searchValue}
      onValueChange={setSearchValue}
    />
  );
}

function CommandLinkGroup({
  heading,
  links,
  fallbackIcon,
  onLinkSelect,
}: {
  heading: string;
  links: CommandLinkItem[];
  fallbackIcon?: React.ComponentType<LucideProps>;
  onLinkSelect: (href: string, openInNewTab?: boolean) => void;
}) {
  return (
    <CommandGroup heading={heading}>
      {links.map((link) => {
        const Icon = link?.icon ?? fallbackIcon ?? React.Fragment;

        return (
          <CommandItem
            key={link.href}
            keywords={link.keywords}
            onSelect={() => onLinkSelect(link.href, link.openInNewTab)}
          >
            {link?.iconImage ? (
              <Image
                className="rounded-sm corner-squircle supports-corner-shape:rounded-[50%]"
                src={link.iconImage}
                alt={link.title}
                width={16}
                height={16}
                unoptimized
              />
            ) : (
              <Icon />
            )}
            {link.title}
          </CommandItem>
        );
      })}
    </CommandGroup>
  );
}

type CommandKind = "command" | "page" | "link";

type CommandMetaMap = Map<
  string,
  {
    commandKind: CommandKind;
  }
>;

function buildCommandMetaMap() {
  const commandMetaMap: CommandMetaMap = new Map();

  commandMetaMap.set("Download vCard", { commandKind: "command" });

  commandMetaMap.set("Light", { commandKind: "command" });
  commandMetaMap.set("Dark", { commandKind: "command" });
  commandMetaMap.set("Auto", { commandKind: "command" });

  commandMetaMap.set("Copy Mark as SVG", {
    commandKind: "command",
  });
  commandMetaMap.set("Copy Logotype as SVG", {
    commandKind: "command",
  });
  commandMetaMap.set("Download Brand Assets", {
    commandKind: "command",
  });

  SOCIAL_LINK_ITEMS.forEach((item) => {
    commandMetaMap.set(item.title, {
      commandKind: "link",
    });
  });

  return commandMetaMap;
}

const COMMAND_META_MAP = buildCommandMetaMap();

const ENTER_ACTION_LABELS: Record<CommandKind, string> = {
  command: "Run Command",
  page: "Go to Page",
  link: "Open Link",
};

function CommandMenuFooter() {
  const selectedCommandKind = useCommandState(
    (state) => COMMAND_META_MAP.get(state.value)?.commandKind ?? "page",
  );

  return (
    <>
      <div className="flex h-10" />

      <div className="absolute inset-x-0 bottom-0 flex h-10 items-center justify-between gap-2 border-t bg-zinc-100/30 px-4 text-xs font-medium dark:bg-zinc-800/30">
        <NSRMark className="size-6 text-muted-foreground" aria-hidden />

        <div className="flex shrink-0 items-center gap-2">
          <span>{ENTER_ACTION_LABELS[selectedCommandKind]}</span>
          <Kbd>
            <CornerDownLeftIcon />
          </Kbd>
          <Separator
            orientation="vertical"
            className="data-[orientation=vertical]:h-4"
          />
          <span className="text-muted-foreground">Exit</span>
          <Kbd>Esc</Kbd>
        </div>
      </div>
    </>
  );
}

function postToCommandLinkItem(post: Post): CommandLinkItem {
  const isComponent = post.metadata?.category === "snippets";

  const IconComponent = isComponent
    ? (props: LucideProps) => (
        <ComponentIcon {...props} variant={post.metadata.icon} />
      )
    : undefined;

  return {
    title: post.metadata.title,
    href: isComponent ? `/notes/${post.slug}` : `/blog/${post.slug}`,
    keywords: isComponent ? ["snippet", "notes"] : undefined,
    icon: IconComponent,
  };
}
