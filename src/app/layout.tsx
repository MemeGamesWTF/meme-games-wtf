import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AccountProvider } from "@/components/auth/auth-provider";
import { CatalogProvider } from "@/components/games/catalog-provider";
import { GameStatsProvider } from "@/components/games/game-stats-provider";
import { AppFrame } from "@/components/layout/app-frame";
import { BetaNotice } from "@/components/layout/beta-notice";
import { AccountWalletProvider } from "@/components/wallet/account-wallet-provider";
import { WtfEligibilityProvider } from "@/components/wallet/wtf-eligibility-provider";
import { WalletProvider } from "@/components/wallet/wallet-provider";
import { getCatalog } from "@/lib/catalog";
import "./globals.css";

const themeInitializationScript = `
  (function () {
    try {
      if (localStorage.getItem("memegames-theme") === "light") {
        document.documentElement.setAttribute("data-theme", "light");
      }
    } catch (_) {}
  })();
`;

export const metadata: Metadata = {
  title: "MemeGames.wtf",
  description: "Play the Internet. The internet happens. We turn it into games.",
};

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const catalog = await getCatalog();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitializationScript }} />
      </head>
      <body>
        <AccountProvider>
          <GameStatsProvider>
            <WalletProvider>
              <AccountWalletProvider>
                <WtfEligibilityProvider>
                  <CatalogProvider catalog={catalog}>
                    <AppFrame>{children}</AppFrame>
                    <BetaNotice />
                  </CatalogProvider>
                </WtfEligibilityProvider>
              </AccountWalletProvider>
            </WalletProvider>
          </GameStatsProvider>
        </AccountProvider>
      </body>
    </html>
  );
}
