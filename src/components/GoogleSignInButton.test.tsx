import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import { GoogleSignInButton } from "./GoogleSignInButton";

describe("GoogleSignInButton", () => {
  it("renders nothing when VITE_GOOGLE_CLIENT_ID is not configured", () => {
    // Matches this project's other "not configured -> quietly unavailable" components
    // rather than showing a broken button or throwing.
    const { container } = render(<GoogleSignInButton onCredential={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });
});
