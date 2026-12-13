import { PredictiveSearchProvider } from "@shopify/hydrogen/react";
import { Suspense, ViewTransition } from "react";

import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { shopConfig } from "@/lib/config";

import { NavAccount, NavAccountFallback } from "./account";
import { CartIcon, CartIconFallback } from "./cart";
import { NavCategories } from "./categories";
import { SearchModal } from "./search-modal";

export function Nav() {
  return (
    <ViewTransition name="storefront-nav" default="none">
      <nav
        className="sticky top-0 z-30 w-full bg-background pt-[env(safe-area-inset-top,0px)] transition-shadow duration-250"
        id="nav-outer"
      >
        <Container className="relative flex min-h-16 flex-wrap items-center gap-2.5 md:h-16 md:flex-nowrap md:gap-5">
          <NavCategories />

          <div className="flex items-center gap-5 ml-auto">
            {shopConfig.search.isEnabled && (
              <PredictiveSearchProvider
                debounceInMs={300}
                limit={3}
                types={["PRODUCT", "COLLECTION", "QUERY"]}
              >
                <SearchModal />
              </PredictiveSearchProvider>
            )}
            {shopConfig.auth.isEnabled && (
              <Suspense fallback={<NavAccountFallback />}>
                <NavAccount />
              </Suspense>
            )}
            <Suspense fallback={<CartIconFallback />}>
              <CartIcon />
            </Suspense>
          </div>
        </Container>
      </nav>
    </ViewTransition>
  );
}
