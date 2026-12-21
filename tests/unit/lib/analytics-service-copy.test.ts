import { describe, expect, it } from "vitest";
import serviceSettings from "@/data/analytics-service.json";
import privacyCopy from "@/data/copy/privacy.json";
import { withServiceNames } from "@/lib/analytics/service-copy";

const { serviceName, providerName, policyUrl } = serviceSettings;
const asText = (value: unknown) => JSON.stringify(value);

describe("nama layanan statistik", () => {
  it("tidak disebut di kartu izin maupun label pilihan yang tampil berulang", () => {
    const repeatedCopy = asText([privacyCopy.card, privacyCopy.choice]);
    expect(repeatedCopy).not.toContain(serviceName);
    expect(repeatedCopy).not.toContain(providerName);
  });

  it("disebut jujur di halaman Privasi, dari satu konfigurasi, tanpa penanda tersisa", () => {
    const pageCopy = asText(withServiceNames(privacyCopy));
    expect(pageCopy).toContain(serviceName);
    expect(pageCopy).toContain(policyUrl);
    expect(pageCopy).not.toMatch(/\{\w+\}/);
  });

  it("membiarkan penanda yang tidak dikenal agar salah ketik terlihat", () => {
    expect(withServiceNames({ text: "{unknownSetting}" })).toEqual({ text: "{unknownSetting}" });
  });
});
