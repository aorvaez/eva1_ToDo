/// <reference types="node" />
import assert from "node:assert/strict";
import { after, afterEach, before, beforeEach, describe, test } from "node:test";

import {
  byId,
  byLabel,
  byText,
  createTask,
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

const cardTitles = (driver: Driver) =>
  driver
    .$$('android=new UiSelector().descriptionStartsWith("Editar tarea: ")')
    .map((card) => card.getAttribute("content-desc"));

describe("Tareas: crear, validar, editar, eliminar e importar", { timeout: 20 * 60_000 }, () => {
  let driver: Driver;
  before(async () => {
    driver = await startSession();
  });
  beforeEach(() => resetApp(driver));
  afterEach((t) => screenshot(driver, t.name));
  after(() => endSession(driver, "tareas"));

  test("E2E-01 sin tareas se ve el estado vacío", async () => {
    await byText(driver, "Aún no tienes tareas").waitForDisplayed();
  });

  test("E2E-02 crear una tarea la muestra en la lista", async () => {
    await createTask(driver, "Comprar pan", "Pan integral");
    assert.equal(await byText(driver, "Aún no tienes tareas").isExisting(), false);
  });

  test("E2E-03 guardar sin datos muestra los errores y no guarda", async () => {
    await openNewTask(driver);
    await save(driver);
    await byText(driver, "El título es obligatorio").waitForDisplayed();
    await byText(driver, "La descripción es obligatoria").waitForDisplayed();
    await driver.back();
    await byText(driver, "Aún no tienes tareas").waitForDisplayed();
  });

  test("E2E-04 editar el título actualiza la tarjeta", async () => {
    await createTask(driver, "Llamar a Ana", "Por el cumpleaños");
    await tap(driver, "Editar tarea: Llamar a Ana");
    await fillTask(driver, "Llamar a Ana y Luis");
    await save(driver);
    await byLabel(driver, "Editar tarea: Llamar a Ana y Luis").waitForDisplayed();
    assert.equal(await byLabel(driver, "Editar tarea: Llamar a Ana").isExisting(), false);
  });

  test("E2E-05 eliminar pide confirmación: cancelar la conserva, eliminar la quita", async () => {
    await createTask(driver, "Pagar la luz", "Antes del viernes");
    await tap(driver, "Eliminar tarea: Pagar la luz");
    await byId(driver, "android:id/button2").click(); // Cancelar
    await byLabel(driver, "Editar tarea: Pagar la luz").waitForDisplayed();

    await tap(driver, "Eliminar tarea: Pagar la luz");
    await byId(driver, "android:id/button1").click(); // Eliminar
    await byText(driver, "Aún no tienes tareas").waitForDisplayed();
  });

  test("E2E-06 importar trae tareas y repetirlo no las duplica", async () => {
    await tap(driver, "Importar tareas");
    await driver.waitUntil(async () => (await cardTitles(driver)).length > 0);
    const first = await cardTitles(driver);

    await tap(driver, "Importar tareas");
    // shortcut: fixed pause because "Importando…" can come and go before we look; raise it on a slow network.
    await driver.pause(3000);
    await byText(driver, "Importar tareas").waitForDisplayed();
    const second = await cardTitles(driver);
    assert.deepEqual(second, first);
    assert.equal(new Set(second).size, second.length);
  });
});
