"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Catalog } from "@/lib/catalog";
import { buildCatalog } from "@/lib/catalog-build";
import { fetchCatalogGames } from "@/lib/legacy/games";

const CatalogContext = createContext<{ catalog: Catalog; fresh: boolean } | null>(null);

export function CatalogProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  const [state, setState] = useState({ catalog, fresh: false });

  // The pages hold the games as they were at build time; ask for today's list.
  useEffect(() => {
    let active = true;
    fetchCatalogGames()
      .then((live) => {
        if (active) setState((current) => ({ catalog: live.length > 0 ? buildCatalog(live) : current.catalog, fresh: true }));
      })
      .catch(() => {
        if (active) setState((current) => ({ ...current, fresh: true }));
      });
    return () => { active = false; };
  }, []);

  return <CatalogContext.Provider value={state}>{children}</CatalogContext.Provider>;
}

function useCatalogState() {
  const state = useContext(CatalogContext);
  if (!state) throw new Error("useCatalog must be used inside CatalogProvider");
  return state;
}

export function useCatalog() {
  return useCatalogState().catalog;
}

/** True once the browser has asked the database for the current list. */
export function useCatalogIsFresh() {
  return useCatalogState().fresh;
}
