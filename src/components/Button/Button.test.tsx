// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import type { FormEvent } from "react";
import { Button } from "./Button.js";
import { BUTTON_VARIANTS } from "./Button.types.js";

afterEach(cleanup);

const VARIANT_EXPECTED_CLASSES = {
  contained: ["bg-blue-600", "text-white", "shadow-md"],
  outlined: ["bg-transparent", "border", "border-blue-600", "text-blue-600"],
  text: ["bg-transparent", "border-0", "text-blue-600"],
} as const;

const DISABLED_CLASSES = [
  "opacity-50",
  "cursor-not-allowed",
  "pointer-events-none",
];

describe("Button click handling", () => {
  it("calls onClick exactly once per click", async () => {
    const onClick = vi.fn();
    render(<Button variant="contained" label="Go" onClick={onClick} />);
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not call onClick when disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button variant="contained" label="Go" disabled onClick={onClick} />,
    );
    const button = screen.getByRole("button", { name: "Go" });
    await userEvent.click(button);
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("Button keyboard activation", () => {
  it.each(["{Enter}", " "])("activates on %j when focused", async (key) => {
    const onClick = vi.fn();
    render(<Button variant="text" label="Go" onClick={onClick} />);
    await userEvent.tab();
    expect(screen.getByRole("button")).toBe(document.activeElement);
    await userEvent.keyboard(key);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it.each(["{Enter}", " "])(
    "does not activate on %j when disabled",
    async (key) => {
      const onClick = vi.fn();
      render(<Button variant="text" label="Go" disabled onClick={onClick} />);
      screen.getByRole("button").focus();
      await userEvent.keyboard(key);
      expect(onClick).not.toHaveBeenCalled();
    },
  );
});

describe("Button rendering", () => {
  it.each(BUTTON_VARIANTS)(
    "renders a native button with %s classes",
    (variant) => {
      render(<Button variant={variant} label="Go" />);
      const button = screen.getByRole("button", { name: "Go" });
      expect(button.tagName).toBe("BUTTON");
      for (const cls of VARIANT_EXPECTED_CLASSES[variant]) {
        expect(button.classList.contains(cls)).toBe(true);
      }
      for (const cls of DISABLED_CLASSES) {
        expect(button.classList.contains(cls)).toBe(false);
      }
    },
  );

  it("distinguishes variants from one another", () => {
    const classLists = BUTTON_VARIANTS.map((variant) => {
      const { unmount } = render(<Button variant={variant} label="Go" />);
      const value = screen.getByRole("button").className;
      unmount();
      return value;
    });
    expect(new Set(classLists).size).toBe(BUTTON_VARIANTS.length);
  });

  it.each(BUTTON_VARIANTS)(
    "adds disabled styling for %s when disabled",
    (variant) => {
      render(<Button variant={variant} label="Go" disabled />);
      const button = screen.getByRole("button");
      expect((button as HTMLButtonElement).disabled).toBe(true);
      for (const cls of DISABLED_CLASSES) {
        expect(button.classList.contains(cls)).toBe(true);
      }
    },
  );

  it("renders an empty button when label is undefined", () => {
    expect(() => render(<Button variant="contained" />)).not.toThrow();
    const button = screen.getByRole("button");
    expect(button.tagName).toBe("BUTTON");
    expect(button.childNodes.length).toBe(0);
  });

  it("renders an empty button when label is an empty string", () => {
    render(<Button variant="contained" label="" />);
    expect(screen.getByRole("button").childNodes.length).toBe(0);
  });

  it("passes native attributes through", () => {
    render(
      <Button
        variant="contained"
        label="Go"
        id="save"
        title="Save it"
        aria-label="Save"
        data-testid="btn"
        name="save-btn"
      />,
    );
    const button = screen.getByTestId("btn");
    expect(button.getAttribute("id")).toBe("save");
    expect(button.getAttribute("title")).toBe("Save it");
    expect(button.getAttribute("aria-label")).toBe("Save");
    expect(button.getAttribute("name")).toBe("save-btn");
  });

  it("merges className with variant classes", () => {
    render(<Button variant="outlined" label="Go" className="custom-class" />);
    const button = screen.getByRole("button");
    expect(button.classList.contains("custom-class")).toBe(true);
    for (const cls of VARIANT_EXPECTED_CLASSES.outlined) {
      expect(button.classList.contains(cls)).toBe(true);
    }
  });
});

describe("Button disabled toggling", () => {
  it("calls onClick only while enabled across re-renders", async () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button
        variant="contained"
        label="Go"
        disabled={false}
        onClick={onClick}
      />,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button variant="contained" label="Go" disabled onClick={onClick} />,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button
        variant="contained"
        label="Go"
        disabled={false}
        onClick={onClick}
      />,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});

describe("Button inside a form", () => {
  it('does not submit by default (type="button")', async () => {
    const onSubmit = vi.fn((e: FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button variant="contained" label="Go" />
      </form>,
    );
    const button = screen.getByRole("button");
    expect(button.getAttribute("type")).toBe("button");
    await userEvent.click(button);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits when type="submit" is set explicitly', async () => {
    const onSubmit = vi.fn((e: FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button variant="contained" label="Go" type="submit" />
      </form>,
    );
    await userEvent.click(screen.getByRole("button"));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
