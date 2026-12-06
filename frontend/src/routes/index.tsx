import { createBrowserRouter } from "react-router";
import { type ComponentType } from "react";

import ErrorPage from "../pages/error";
import RouteLayout from "./routeLayout";
import { usePageTitle } from "./usePageTitle";

function titledPage(title: string, load: () => Promise<{ default: ComponentType }>) {
    return async () => {
        const { default: Page } = await load();
        return {
            Component: function TitledPage() {
                usePageTitle(title);
                return <Page />;
            },
        };
    };
}

export const router = createBrowserRouter([
    {
        Component: RouteLayout,
        ErrorBoundary: ErrorPage,
        children: [
            { path: "/", lazy: titledPage("Home", () => import("../pages/home")) },
            { path: "/pokedex", lazy: titledPage("PokéDex", () => import("../pages/pokedex")) },
            {
                path: "/pokedex/:id",
                lazy: async () => {
                    const { default: Component } = await import("../pages/pokedexDetail");
                    return { Component };
                },
            },
            { path: "/teams", lazy: titledPage("Team Editor", () => import("../pages/teams")) },
            { path: "/simulator", lazy: titledPage("Battle Simulator", () => import("../pages/simulator")) },
            { path: "/trainer", lazy: titledPage("Trainer Card", () => import("../pages/trainer")) },
            { path: "/login", lazy: titledPage("Log in", () => import("../pages/login")) },
            { path: "/register", lazy: titledPage("Sign up", () => import("../pages/register")) },
            { path: "*", lazy: titledPage("Page not found", () => import("../pages/notFound")) },
        ],
    },
]);
