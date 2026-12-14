import * as Location from "expo-location";

export type LocationResult =
  | { status: "ok"; lat: number; lon: number }
  | { status: "denied"; canAskAgain: boolean }
  | { status: "unavailable" };

// Trust boundary: a sensor value is checked before it is stored.
function isCoordinate(value: number, limit: number) {
  return Number.isFinite(value) && Math.abs(value) <= limit;
}

export const BALANCED_WAIT_MS = 8_000;
export const GPS_WAIT_MS = 20_000;

// getCurrentPositionAsync has no timeout of its own: without one the form could wait forever.
async function positionWithin(ms: number, options: Location.LocationOptions) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("No location fix in time")), ms);
  });
  try {
    return await Promise.race([Location.getCurrentPositionAsync(options), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

// Foreground only: a task is tagged once, at creation, not tracked.
// Balanced uses Wi-Fi and cell networks (quick, light on battery) but never turns on the GPS, so it gets no fix
// when network location is off (Google "Location Accuracy" disabled, or an emulator). Then the GPS gets one try,
// without showing the settings dialog a second time.
export async function getCurrentLocation(): Promise<LocationResult> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return { status: "denied", canAskAgain: permission.canAskAgain };

    const { coords } = await positionWithin(BALANCED_WAIT_MS, { accuracy: Location.Accuracy.Balanced }).catch(() =>
      positionWithin(GPS_WAIT_MS, { accuracy: Location.Accuracy.High, mayShowUserSettingsDialog: false }),
    );
    if (!isCoordinate(coords.latitude, 90) || !isCoordinate(coords.longitude, 180)) {
      return { status: "unavailable" };
    }
    return { status: "ok", lat: coords.latitude, lon: coords.longitude };
  } catch {
    // Services turned off, no fix, or a native error: the task is saved without a place.
    return { status: "unavailable" };
  }
}

// Turns coordinates into "Ciudad, Región". Best effort: undefined means show the coordinates instead.
export async function describePlace(lat: number, lon: number): Promise<string | undefined> {
  try {
    const [address] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
    const name = [address?.city ?? address?.district ?? address?.subregion, address?.region].filter(Boolean).join(", ");
    return name || undefined;
  } catch {
    return undefined;
  }
}
