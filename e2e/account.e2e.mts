/// <reference types="node" />
import { after, afterEach, before, beforeEach, describe, test } from "node:test";

import { byLabel, byText, endSession, hideKeyboard, resetApp, screenshot, startSession, tap, type Driver } from "./app.mts";

// Needs the Firebase .env at build time (otherwise the "Iniciar sesión" header button does not exist).
describe("Cuenta: inicio de sesión opcional", { timeout: 10 * 60_000 }, () => {
  let driver: Driver;
  before(async () => {
    driver = await startSession();
  });
  beforeEach(async () => {
    await resetApp(driver);
    await tap(driver, "Iniciar sesión");
    await byLabel(driver, "Correo").waitForDisplayed();
  });
  afterEach((t) => screenshot(driver, t.name));
  after(() => endSession(driver, "cuenta"));

  test("E2E-07 credenciales incorrectas muestran el error en español", async () => {
    // An address that is never registered, so the test creates nothing in Firebase.
    await byLabel(driver, "Correo").setValue("e2e-no-existe@example.com");
    await byLabel(driver, "Contraseña").setValue("clave-incorrecta");
    await hideKeyboard(driver);
    await tap(driver, "Iniciar sesión");
    await byText(driver, "Correo o contraseña incorrectos.").waitForDisplayed({ timeout: 30_000 });
  });

  test("E2E-08 seguir sin cuenta vuelve a la lista", async () => {
    await tap(driver, "Seguir sin cuenta");
    await byText(driver, "Aún no tienes tareas").waitForDisplayed();
  });
});
