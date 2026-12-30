import type { SVGProps } from "react";

export type AppIconName =
  | "archive"
  | "bolt"
  | "copy"
  | "crown"
  | "external"
  | "eye"
  | "flame"
  | "gamepad"
  | "globe"
  | "handshake"
  | "heart"
  | "home"
  | "info"
  | "leaderboard"
  | "lock"
  | "map"
  | "menu"
  | "message"
  | "moon"
  | "play"
  | "share"
  | "shield"
  | "shop"
  | "sparkles"
  | "star"
  | "sun"
  | "swords"
  | "target"
  | "trend-down"
  | "trend-up"
  | "trophy"
  | "users"
  | "x"
  | "x-social"
  | "minus"
  | "check"
  | "chevron-left"
  | "chevron-right";

type AppIconProps = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: AppIconName;
  size?: number;
};

function IconPaths({ name }: { name: AppIconName }) {
  switch (name) {
    case "archive":
      return <><path d="M4 6.5h16v13H4z" /><path d="M3 3.5h18v3H3zM9 11h6" /></>;
    case "bolt":
      return <path d="m13.2 2-8 12h6l-.4 8 8-12h-6z" />;
    case "copy":
      return <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>;
    case "crown":
      return <><path d="m3 7 4.2 3L12 4l4.8 6L21 7l-2 11H5z" /><path d="M6 21h12" /></>;
    case "external":
      return <><path d="M7 17 17 7M9 7h8v8" /><path d="M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6" /></>;
    case "eye":
      return <><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></>;
    case "flame":
      return <path d="M13.8 2.5c.5 4-2.8 4.8-1.7 8.1.6 1.8 2.3 2.1 3.2.7 1.3-2 1-4.2.8-5.3 3.2 2.1 5.4 5.2 5.4 8.4 0 4.2-3 7.1-7 7.1s-7-3.1-7-7.2c0-4.7 3.2-8 7.7-11.7-.2 2.9.4 4.7 1.7 5.4.3-2.1.8-3.8 1.9-5.5Z" />;
    case "gamepad":
      return <><path d="M7.2 7h9.6a4 4 0 0 1 3.8 2.8l1.1 3.8a3 3 0 0 1-5.1 2.9L15 15H9l-1.6 1.5a3 3 0 0 1-5.1-2.9l1.1-3.8A4 4 0 0 1 7.2 7Z" /><path d="M7 10v4M5 12h4" /><circle cx="16.5" cy="11" r=".7" fill="currentColor" stroke="none" /><circle cx="18.5" cy="13" r=".7" fill="currentColor" stroke="none" /></>;
    case "globe":
      return <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>;
    case "handshake":
      return <><path d="m8 12 3-3a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 0 2.8 0L20 8" /><path d="m4 8 4.6-3 3.1 1.4M4 8l-2 4 5 5 2-1 2 2 2-1 2 1 5-6-2-4M8 12l5 5" /></>;
    case "heart":
      return <path d="M20.8 5.8a5.4 5.4 0 0 0-7.7 0L12 7l-1.1-1.2a5.4 5.4 0 0 0-7.7 7.6L12 22l8.8-8.6a5.4 5.4 0 0 0 0-7.6Z" />;
    case "home":
      return <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>;
    case "info":
      return <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.2v.1" /></>;
    case "leaderboard":
      return <><path d="M4 20v-6h4v6M10 20V8h4v12M16 20V4h4v16M2 20h20" /></>;
    case "lock":
      return <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" /></>;
    case "map":
      return <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" /><path d="M9 3v15M15 6v15" /></>;
    case "menu":
      return <path d="M4 7h16M4 12h16M4 17h16" />;
    case "message":
      return <path d="M20 15a3 3 0 0 1-3 3H8l-5 3V7a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3Z" />;
    case "moon":
      return <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z" />;
    case "play":
      return <><circle cx="12" cy="12" r="9" /><path d="m10 8 6 4-6 4z" /></>;
    case "share":
      return <><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5" /></>;
    case "shield":
      return <path d="M12 2 4 5v6c0 5 3.4 8.7 8 11 4.6-2.3 8-6 8-11V5z" />;
    case "shop":
      return <><path d="M5 8h14l1 13H4z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>;
    case "sparkles":
      return <><path d="m12 2 1.2 4.1L17 8l-3.8 1.9L12 14l-1.2-4.1L7 8l3.8-1.9zM19 14l.7 2.3L22 17.5l-2.3 1.2L19 21l-.7-2.3-2.3-1.2 2.3-1.2zM5 14l.6 1.8 1.9 1-.9.5-.7 1.8-.6-1.8-1.9-1 .9-.5z" /></>;
    case "star":
      return <path d="m12 2.5 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5-4.7-4.6 6.5-.9z" />;
    case "sun":
      return <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>;
    case "swords":
      return <><path d="m4 3 6.5 6.5M14.5 14.5 21 21M3 4l2 5 2-2M20 3l-6.5 6.5M9.5 14.5 3 21M21 4l-2 5-2-2" /><path d="m8.3 12.7 3 3M15.7 12.7l-3 3" /></>;
    case "target":
      return <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>;
    case "trend-down":
      return <><path d="m4 7 6 6 4-4 6 6" /><path d="M15 15h5v-5" /></>;
    case "trend-up":
      return <><path d="m4 17 6-6 4 4 6-6" /><path d="M15 9h5v5" /></>;
    case "trophy":
      return <><path d="M7 3h10v5a5 5 0 0 1-10 0zM12 13v5M8 21h8M9 18h6" /><path d="M7 5H3v2a4 4 0 0 0 4 4M17 5h4v2a4 4 0 0 1-4 4" /></>;
    case "users":
      return <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2" /><path d="M16 5.5a3 3 0 0 1 0 5.5M17 14a4 4 0 0 1 4 4v2" /></>;
    case "x":
      return <path d="M5 5l14 14M19 5 5 19" />;
    case "x-social":
      return <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117Z" fill="currentColor" stroke="none" />;
    case "minus":
      return <path d="M5 12h14" />;
    case "check":
      return <path d="m5 12 4 4L19 6" />;
    case "chevron-left":
      return <path d="m15 18-6-6 6-6" />;
    case "chevron-right":
      return <path d="m9 18 6-6-6-6" />;
  }
}

export function AppIcon({
  name,
  size = 20,
  className = "",
  strokeWidth = 1.9,
  ...props
}: AppIconProps) {
  return (
    <svg
      aria-hidden="true"
      className={`block shrink-0 ${className}`}
      fill="none"
      focusable="false"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
      {...props}
    >
      <IconPaths name={name} />
    </svg>
  );
}
