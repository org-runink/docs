import { beforeEach, describe, expect, it, vi } from "vitest";
import { readChoice, saveChoices } from "@/lib/consent";

const gtagMock = vi.fn();

describe("Cookie consent choices", () => {
  beforeEach(() => {
    localStorage.clear();
    gtagMock.mockClear();
    Object.defineProperty(navigator, "globalPrivacyControl", {
      configurable: true,
      value: false,
    });
    vi.stubGlobal("gtag", gtagMock);
  });

  it("saves and applies an analytics acceptance", () => {
    saveChoices({ analytics: "granted" });

    expect(readChoice("analytics")).toBe("granted");
    expect(JSON.parse(localStorage.getItem("cookie_consent_analytics") ?? "null")).toMatchObject({
      choice: "granted",
    });
    expect(gtagMock).toHaveBeenCalledWith("consent", "update", {
      analytics_storage: "granted",
    });
  });

  it("saves and applies an analytics refusal", () => {
    saveChoices({ analytics: "denied" });

    expect(readChoice("analytics")).toBe("denied");
    expect(gtagMock).toHaveBeenCalledWith("consent", "update", {
      analytics_storage: "denied",
    });
  });

  it("lets Global Privacy Control override a stored acceptance", () => {
    saveChoices({ analytics: "granted" });
    Object.defineProperty(navigator, "globalPrivacyControl", {
      configurable: true,
      value: true,
    });

    expect(readChoice("analytics")).toBe("denied");
  });

  it("keeps analytics and advertising choices independent", () => {
    saveChoices({ analytics: "granted", advertising: "denied" });

    expect(readChoice("analytics")).toBe("granted");
    expect(readChoice("advertising")).toBe("denied");
    expect(gtagMock).toHaveBeenCalledWith("consent", "update", {
      analytics_storage: "granted",
    });
    expect(gtagMock).toHaveBeenCalledWith("consent", "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  });
});
