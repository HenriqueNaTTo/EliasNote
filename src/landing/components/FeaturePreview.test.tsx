import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FEATURE_META } from "@/landing/data";
import { FeaturePreview } from "./FeaturePreview";

describe("prévias de funcionalidades", () => {
  it("gera uma prévia distinta para cada funcionalidade", () => {
    const rendered = FEATURE_META.map((feature) => {
      const { container, unmount } = render(<FeaturePreview feature={feature} />);
      const html = container.innerHTML;
      unmount();
      expect(html.length).toBeGreaterThan(100);
      return html;
    });

    expect(new Set(rendered).size).toBe(FEATURE_META.length);
  });
});
