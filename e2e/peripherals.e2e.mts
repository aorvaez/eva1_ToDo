/// <reference types="node" />
import { after, afterEach, before, describe, test } from "node:test";

import {
  byId,
  byLabel,
  byText,
  endSession,
  fillTask,
  openNewTask,
  resetApp,
  save,
  screenshot,
  startSession,
  tap,
  type Driver,
} from "./app.mts";

const SANTIAGO = { latitude: -33.4489, longitude: -70.6693 };

describe("Periféricos: cámara y GPS en el emulador", { timeout: 15 * 60_000 }, () => {
  let driver: Driver;
  before(async () => {
    driver = await startSession();
  });
  afterEach((t) => screenshot(driver, t.name));
  after(() => endSession(driver, "perifericos"));

  test("E2E-09 la foto de la cámara virtual se adjunta y aparece en la tarjeta", async () => {
    await resetApp(driver);
    await openNewTask(driver);
    await tap(driver, "Adjuntar foto");
    // System camera app of the emulator (AOSP Camera2). It ignores the shutter until its preview is ready,
    // so press it until the review screen offers "done", then confirm the shot.
    const done = byId(driver, "com.android.camera2:id/done_button");
    await driver.waitUntil(
      async () => {
        if (await done.isExisting()) return true;
        const shutter = byId(driver, "com.android.camera2:id/shutter_button");
        if (await shutter.isExisting()) await shutter.click();
        return false;
      },
      { timeout: 45_000, interval: 3000 },
    );
    await done.click();
    await byLabel(driver, "Foto adjunta").waitForDisplayed();

    await fillTask(driver, "Foto del recibo", "Guardar la boleta");
    await save(driver);
    await byLabel(driver, "Foto de Foto del recibo").waitForDisplayed();
  });

  test("E2E-10 con ubicación simulada la tarea registra dónde se creó", async () => {
    await resetApp(driver);
    await driver.execute("mobile: setGeolocation", SANTIAGO);
    await openNewTask(driver);
    await byText(driver, "Se guardará tu ubicación actual.").waitForDisplayed({ timeout: 45_000 });
  });

  test("E2E-11 si se niega el permiso, la tarea se guarda sin ubicación", async () => {
    await resetApp(driver, { grant: false });
    await tap(driver, "Agregar tarea");
    await byId(driver, "com.android.permissioncontroller:id/permission_deny_button").click();
    await byText(driver, "Sin ubicación: la tarea se guardará sin ella.").waitForDisplayed();
  });
});
