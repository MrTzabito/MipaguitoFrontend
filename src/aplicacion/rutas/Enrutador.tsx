import { createBrowserRouter, RouterProvider } from "react-router";
import { definicionRutas } from "./definicionRutas";

const router = createBrowserRouter(definicionRutas);

export function Enrutador() {
  return <RouterProvider router={router} />;
}
