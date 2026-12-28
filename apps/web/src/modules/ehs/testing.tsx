import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { ApiProvider } from "@/shared/api/api-provider";
import { SessionProvider, useSession } from "@/shared/auth/session-provider";
import { rememberSession } from "@/test/backend";

// jsdom has no pointer capture, which the choice fields ask about.
HTMLElement.prototype.hasPointerCapture = () => false;

function Ready({ children }: { children: ReactElement }) {
  const { state } = useSession();
  return state.status === "authenticated" ? children : null;
}
/** One page at its address, with the kind of router the app has: leaving a half-filled form needs it. */
export function mount(path: string, pattern: string, element: ReactElement) {
  rememberSession();
  const router = createMemoryRouter([{ path: pattern, element }, { path: "*", element: <p>Somewhere else</p> }], { initialEntries: [path] });
  return render(<SessionProvider><ApiProvider><Ready><RouterProvider router={router} /></Ready></ApiProvider></SessionProvider>);
}
