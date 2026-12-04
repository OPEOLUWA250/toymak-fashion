"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useCookieConsent } from "@/lib/cookie-consent";
import { installMetaPixel, isPrivateUrl, stopMetaPixel, trackPageView } from "@/lib/meta-pixel";

/**
 * Records a PageView per page. Pages change here without a full reload, so
 * this follows the route instead of relying on the initial page load. It also
 * reruns on accepting, which counts the page the visitor is already on.
 *
 * It reruns, too, when a page wipes private details from its own address: the
 * order confirmation arrives as /checkout/success?session_id=… (nothing may be
 * sent then) and drops the payment id once the order is confirmed. The path
 * stays the same, so without this the thank-you page never got a PageView.
 * Other query changes (shop filters) don't count as a new page.
 */
export function MetaPixel() {
  const pathname = usePathname();
  const isPrivate = isPrivateUrl(pathname, useSearchParams().toString());
  const consent = useCookieConsent();

  useEffect(() => {
    if (consent === "granted") trackPageView();
    else if (consent === "denied") stopMetaPixel();
    else installMetaPixel();
  }, [pathname, isPrivate, consent]);

  return null;
}
