import { useLayoutEffect } from "react";

export function usePageTitle(page: string) {
  useLayoutEffect(() => {
    document.title = `TrainerForge | ${page}`;
  }, [page]);
}
