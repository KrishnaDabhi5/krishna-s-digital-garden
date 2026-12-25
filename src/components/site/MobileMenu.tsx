import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AuditButton } from "@/components/home/AuditButton";
import { NAV_ITEMS } from "./nav";
import { SiteNavLink } from "./SiteNavLink";

/** Below md: a full-screen sheet with big serif links. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button type="button" className="icon-btn menu-trigger" aria-label="Open menu">
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="mobile-menu w-full max-w-none sm:max-w-none" aria-describedby={undefined}>
        <SheetTitle className="mono-label">Menu</SheetTitle>
        <nav aria-label="Mobile" className="mobile-menu__links">
          <SiteNavLink to="/" end onClick={() => setOpen(false)}>
            Home
          </SiteNavLink>
          {NAV_ITEMS.map((item) => (
            <SiteNavLink key={item.to} to={item.to} onClick={() => setOpen(false)}>
              {item.label}
            </SiteNavLink>
          ))}
        </nav>
        <AuditButton className="mobile-menu__cta" />
      </SheetContent>
    </Sheet>
  );
}
