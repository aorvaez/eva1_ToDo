import * as Location from "expo-location";

import { BALANCED_WAIT_MS, describePlace, getCurrentLocation, GPS_WAIT_MS } from "@/services/location";

// The GPS is native: the tests replace it and check what the app does with its answers.
jest.mock("expo-location", () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  reverseGeocodeAsync: jest.fn(),
  Accuracy: { Balanced: 3, High: 4 },
}));

const permission = Location.requestForegroundPermissionsAsync as jest.Mock;
const position = Location.getCurrentPositionAsync as jest.Mock;
const geocode = Location.reverseGeocodeAsync as jest.Mock;

beforeEach(() => jest.clearAllMocks());

describe("describePlace", () => {
  it("names the city and region", async () => {
    geocode.mockResolvedValue([{ city: "Santiago", region: "Metropolitana", district: null, subregion: null }]);
    expect(await describePlace(-33.4489, -70.6693)).toBe("Santiago, Metropolitana");
  });

  it("returns undefined when there is no address", async () => {
    geocode.mockResolvedValue([]);
    expect(await describePlace(0, 0)).toBeUndefined();
  });

  it("returns undefined when the lookup fails", async () => {
    geocode.mockRejectedValue(new Error("sin red"));
    expect(await describePlace(0, 0)).toBeUndefined();
  });
});

describe("getCurrentLocation", () => {
  it("returns the latitude and longitude of the fix", async () => {
    permission.mockResolvedValue({ granted: true, status: "granted", canAskAgain: true });
    position.mockResolvedValue({ coords: { latitude: -33.4489, longitude: -70.6693 } });

    expect(await getCurrentLocation()).toEqual({ status: "ok", lat: -33.4489, lon: -70.6693 });
  });

  it("reports denied without asking the GPS for a position", async () => {
    permission.mockResolvedValue({ granted: false, status: "denied", canAskAgain: false });

    expect(await getCurrentLocation()).toEqual({ status: "denied", canAskAgain: false });
    expect(position).not.toHaveBeenCalled();
  });

  it("reports unavailable when the GPS cannot give a position", async () => {
    permission.mockResolvedValue({ granted: true, status: "granted", canAskAgain: true });
    position.mockRejectedValue(new Error("location services off"));

    expect(await getCurrentLocation()).toEqual({ status: "unavailable" });
  });

  // Found on the emulator: balanced accuracy never turns on the GPS, so without network location there is no fix.
  it("falls back to the GPS when the balanced request fails", async () => {
    permission.mockResolvedValue({ granted: true, status: "granted", canAskAgain: true });
    position
      .mockRejectedValueOnce(new Error("no network location"))
      .mockResolvedValueOnce({ coords: { latitude: -33.4489, longitude: -70.6693 } });

    expect(await getCurrentLocation()).toEqual({ status: "ok", lat: -33.4489, lon: -70.6693 });
    expect(position).toHaveBeenLastCalledWith({ accuracy: Location.Accuracy.High, mayShowUserSettingsDialog: false });
  });

  it("falls back to the GPS when the balanced request never answers", async () => {
    jest.useFakeTimers();
    try {
      permission.mockResolvedValue({ granted: true, status: "granted", canAskAgain: true });
      position
        .mockReturnValueOnce(new Promise(() => {}))
        .mockResolvedValueOnce({ coords: { latitude: -33.4489, longitude: -70.6693 } });

      const result = getCurrentLocation();
      await jest.advanceTimersByTimeAsync(BALANCED_WAIT_MS);
      expect(await result).toEqual({ status: "ok", lat: -33.4489, lon: -70.6693 });
    } finally {
      jest.useRealTimers();
    }
  });

  it("reports unavailable when neither request answers in time", async () => {
    jest.useFakeTimers();
    try {
      permission.mockResolvedValue({ granted: true, status: "granted", canAskAgain: true });
      position.mockReturnValue(new Promise(() => {}));

      const result = getCurrentLocation();
      await jest.advanceTimersByTimeAsync(BALANCED_WAIT_MS + GPS_WAIT_MS);
      expect(await result).toEqual({ status: "unavailable" });
    } finally {
      jest.useRealTimers();
    }
  });

  it("rejects coordinates outside the valid range", async () => {
    permission.mockResolvedValue({ granted: true, status: "granted", canAskAgain: true });
    position.mockResolvedValue({ coords: { latitude: 123, longitude: -70 } });

    expect(await getCurrentLocation()).toEqual({ status: "unavailable" });
  });
});
