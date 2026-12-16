import { describe, expect, it } from "vitest";
import router from "./index";

describe("rutas de Personal de zafra", () => {
  it("resuelve la ruta canónica con el permiso de acceso del módulo", () => {
    const resolved = router.resolve("/zafra/distribucion");
    const parentRoute = router
      .getRoutes()
      .find((route) => route.name === "Zafra");

    expect(resolved.name).toBe("ZafraDistribucion");
    expect(parentRoute?.path).toBe("/zafra");
    expect(parentRoute?.meta.requiredFeature).toBe("zafra.acceder");
  });

  it.each([
    ["/zafra/personal", "ZafraPersonal"],
    ["/zafra/vacantes", "ZafraVacantes"],
    ["/zafra/movimientos", "ZafraMovimientos"],
  ])("mantiene %s como pestaña hija", (path, name) => {
    expect(router.resolve(path).name).toBe(name);
  });

  it("redirige la ruta base a Distribución", () => {
    const route = router.getRoutes().find((item) => item.name === "Zafra");

    expect(route?.redirect).toEqual({ name: "ZafraDistribucion" });
    expect(route?.children).toHaveLength(4);
  });
});
