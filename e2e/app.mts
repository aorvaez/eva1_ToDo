/// <reference types="node" />
// Shared Appium session and helpers for the E2E suite.
// Run: `npm run e2e:build` once, `npx appium` in another terminal, then `npm run e2e` (AVD=<name> to pick the emulator).
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { remote } from "webdriverio";

export const APP_ID = "com.aorvaez.todoapp";
export const AVD = process.env.AVD ?? "Pixel_7_API_34";
const APK = path.resolve("android/app/build/outputs/apk/release/app-release.apk");
const ARTIFACTS = path.resolve("e2e/artifacts", AVD);

export type Driver = Awaited<ReturnType<typeof remote>>;

export async function startSession(): Promise<Driver> {
  await mkdir(ARTIFACTS, { recursive: true });
  const driver = await remote({
    hostname: "127.0.0.1",
    port: 4723,
    logLevel: "warn",
    waitforTimeout: 20_000,
    capabilities: {
      platformName: "Android",
      "appium:automationName": "UiAutomator2",
      "appium:avd": AVD,
      "appium:avdLaunchTimeout": 180_000,
      "appium:avdReadyTimeout": 180_000,
      "appium:app": APK,
      "appium:autoGrantPermissions": true,
      "appium:newCommandTimeout": 300,
    },
  });
  await driver.startRecordingScreen({ timeLimit: 1800 });
  return driver;
}

export async function endSession(driver: Driver, name: string) {
  try {
    const video = await driver.stopRecordingScreen();
    await writeFile(path.join(ARTIFACTS, `${name}.mp4`), video, "base64");
  } finally {
    await driver.deleteSession();
  }
}

export async function screenshot(driver: Driver, name: string) {
  await driver.saveScreenshot(path.join(ARTIFACTS, `${name.replace(/[^\p{L}\p{N}-]+/gu, "_")}.png`));
}

// Every test starts from an empty app. `pm clear` also revokes runtime permissions,
// so they are granted again unless the test wants to see the system permission dialog.
export async function resetApp(driver: Driver, { grant = true } = {}) {
  await driver.execute("mobile: clearApp", { appId: APP_ID });
  if (grant) await driver.execute("mobile: changePermissions", { permissions: "all", appPackage: APP_ID, action: "grant" });
  await driver.activateApp(APP_ID);
  const ready = () => byLabel(driver, "Importar tareas").waitForDisplayed({ timeout: 30_000 });
  // shortcut: one relaunch, because the Android 14 emulator sometimes hangs a process started right after
  // `pm clear` (stuck on the splash screen, not a single log line). Raise it if it shows up on other devices.
  await ready().catch(async () => {
    await driver.terminateApp(APP_ID);
    await driver.activateApp(APP_ID);
    await ready();
  });
}

export const byLabel = (driver: Driver, label: string) => driver.$(`~${label}`);
export const byText = (driver: Driver, text: string) => driver.$(`android=new UiSelector().text("${text}")`);
export const byId = (driver: Driver, id: string) => driver.$(`android=new UiSelector().resourceId("${id}")`);

// Taps an accessibility label, scrolling to it first when it is off screen (small phones, open keyboard).
export async function tap(driver: Driver, label: string) {
  const element = byLabel(driver, label);
  if (!(await element.isDisplayed())) {
    await driver.$(
      `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().description("${label}"))`,
    );
  }
  await element.click();
}

export async function hideKeyboard(driver: Driver) {
  if (await driver.isKeyboardShown()) await driver.hideKeyboard();
}

export async function fillTask(driver: Driver, title: string, description?: string) {
  const titleInput = byLabel(driver, "Título");
  await titleInput.waitForDisplayed();
  await titleInput.setValue(title);
  if (description) {
    // The description is a TenTap editor inside a WebView: focus it and type like the on-screen keyboard.
    // The RN WebView and its web content both report the WebView class: tap the outer one.
    await driver.$$('android=new UiSelector().className("android.webkit.WebView")')[0].click();
    await driver.execute("mobile: type", { text: description });
    await closeWebViewKeyboard(driver);
  }
  await hideKeyboard(driver);
}

// Android's "is the keyboard shown" check misses the keyboard opened by the WebView, so hideKeyboard does nothing.
// Look for the keyboard's own window instead, and press Back only when it is really there (Back would leave the form).
async function closeWebViewKeyboard(driver: Driver) {
  await driver.updateSettings({ enableMultiWindows: true });
  try {
    const keyboardOpen = () => driver.$$('android=new UiSelector().packageNameMatches(".*inputmethod.*")').length;
    const shown = await driver
      .waitUntil(async () => (await keyboardOpen()) > 0, { timeout: 5000 })
      .then(() => true, () => false);
    if (shown) {
      await driver.back();
      await driver.waitUntil(async () => (await keyboardOpen()) === 0, { timeout: 5000 });
    }
  } finally {
    await driver.updateSettings({ enableMultiWindows: false });
  }
}

// When the device has "Location Accuracy" off, Google Play services asks to turn it on as soon as the form
// requests the location. Accepting once keeps it on for that emulator.
// shortcut: matches the AVD's English button text; adjust it if the emulator uses another language.
async function acceptLocationAccuracy(driver: Driver) {
  const turnOn = byText(driver, "Turn on");
  const shown = await turnOn.waitForDisplayed({ timeout: 4000 }).then(() => true, () => false);
  if (shown) await turnOn.click();
}

export async function openNewTask(driver: Driver) {
  await tap(driver, "Agregar tarea");
  await acceptLocationAccuracy(driver);
}

// On small screens (Pixel 4, three-button navigation) "Guardar" can sit under the navigation bar and a tap lands
// on the bar. The form leaves room for it at its end, so scroll all the way down first.
export async function save(driver: Driver) {
  const [form] = await driver.$$("android=new UiSelector().scrollable(true)");
  for (let i = 0; form && i < 5; i++) {
    const canScrollMore = await driver.execute("mobile: scrollGesture", {
      elementId: form.elementId,
      direction: "down",
      percent: 1,
    });
    if (!canScrollMore) break;
  }
  await tap(driver, "Guardar");
}

export async function createTask(driver: Driver, title: string, description: string) {
  await openNewTask(driver);
  await fillTask(driver, title, description);
  await save(driver);
  await byLabel(driver, `Editar tarea: ${title}`).waitForDisplayed();
}
