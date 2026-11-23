import { useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router";

export default function RouteLayout() {
    const { pathname, key } = useLocation();
    const previousPath = useRef(pathname);
    const previousMain = useRef<HTMLElement | null>(null);

    useLayoutEffect(() => {
        const main = document.getElementById("main-content");
        const pathChanged = previousPath.current !== pathname;
        const mainChanged = previousMain.current !== null && previousMain.current !== main;
        previousPath.current = pathname;
        previousMain.current = main;

        if (pathChanged) window.scrollTo({ top: 0, behavior: "instant" });
        if (pathChanged || (mainChanged && document.activeElement === document.body)) {
            main?.focus({ preventScroll: true });
        }
    }, [pathname, key]);

    return <Outlet />;
}
