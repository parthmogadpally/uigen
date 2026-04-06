import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge, getToolLabel, getFilename } from "../ToolInvocationBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

// ─── getFilename ──────────────────────────────────────────────────────────────

test("getFilename extracts last segment from unix path", () => {
  expect(getFilename("/src/components/App.jsx")).toBe("App.jsx");
});

test("getFilename extracts last segment from windows-style path", () => {
  expect(getFilename("src\\components\\App.jsx")).toBe("App.jsx");
});

test("getFilename returns value unchanged when no separator present", () => {
  expect(getFilename("App.jsx")).toBe("App.jsx");
});

test("getFilename handles trailing slash by returning last non-empty segment", () => {
  expect(getFilename("/src/components/")).toBe("components");
});

// ─── getToolLabel — str_replace_editor ───────────────────────────────────────

test("getToolLabel returns 'Creating' for str_replace_editor create in-progress", () => {
  expect(getToolLabel("str_replace_editor", { command: "create", path: "/src/App.jsx" }, false)).toBe("Creating App.jsx");
});

test("getToolLabel returns 'Created' for str_replace_editor create done", () => {
  expect(getToolLabel("str_replace_editor", { command: "create", path: "/src/App.jsx" }, true)).toBe("Created App.jsx");
});

test("getToolLabel returns 'Editing' for str_replace_editor str_replace in-progress", () => {
  expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "/src/App.jsx" }, false)).toBe("Editing App.jsx");
});

test("getToolLabel returns 'Edited' for str_replace_editor str_replace done", () => {
  expect(getToolLabel("str_replace_editor", { command: "str_replace", path: "/src/App.jsx" }, true)).toBe("Edited App.jsx");
});

test("getToolLabel returns 'Reading' for str_replace_editor view in-progress", () => {
  expect(getToolLabel("str_replace_editor", { command: "view", path: "/src/App.jsx" }, false)).toBe("Reading App.jsx");
});

test("getToolLabel returns 'Read' for str_replace_editor view done", () => {
  expect(getToolLabel("str_replace_editor", { command: "view", path: "/src/App.jsx" }, true)).toBe("Read App.jsx");
});

test("getToolLabel returns 'Editing' for str_replace_editor insert in-progress", () => {
  expect(getToolLabel("str_replace_editor", { command: "insert", path: "/src/App.jsx" }, false)).toBe("Editing App.jsx");
});

test("getToolLabel returns 'Edited' for str_replace_editor insert done", () => {
  expect(getToolLabel("str_replace_editor", { command: "insert", path: "/src/App.jsx" }, true)).toBe("Edited App.jsx");
});

test("getToolLabel returns 'Reverting' for str_replace_editor undo_edit in-progress", () => {
  expect(getToolLabel("str_replace_editor", { command: "undo_edit", path: "/src/App.jsx" }, false)).toBe("Reverting App.jsx");
});

test("getToolLabel returns 'Reverted' for str_replace_editor undo_edit done", () => {
  expect(getToolLabel("str_replace_editor", { command: "undo_edit", path: "/src/App.jsx" }, true)).toBe("Reverted App.jsx");
});

// ─── getToolLabel — file_manager ──────────────────────────────────────────────

test("getToolLabel returns 'Deleting' for file_manager delete in-progress", () => {
  expect(getToolLabel("file_manager", { command: "delete", path: "/src/App.jsx" }, false)).toBe("Deleting App.jsx");
});

test("getToolLabel returns 'Deleted' for file_manager delete done", () => {
  expect(getToolLabel("file_manager", { command: "delete", path: "/src/App.jsx" }, true)).toBe("Deleted App.jsx");
});

test("getToolLabel returns 'Renaming' for file_manager rename in-progress", () => {
  expect(getToolLabel("file_manager", { command: "rename", path: "/src/App.jsx", new_path: "/src/NewApp.jsx" }, false)).toBe("Renaming App.jsx");
});

test("getToolLabel returns 'Renamed X → Y' for file_manager rename done", () => {
  expect(getToolLabel("file_manager", { command: "rename", path: "/src/App.jsx", new_path: "/src/NewApp.jsx" }, true)).toBe("Renamed App.jsx → NewApp.jsx");
});

test("getToolLabel returns 'Renaming' for file_manager rename done without new_path", () => {
  expect(getToolLabel("file_manager", { command: "rename", path: "/src/App.jsx" }, true)).toBe("Renaming App.jsx");
});

// ─── getToolLabel — fallbacks ─────────────────────────────────────────────────

test("getToolLabel returns raw toolName for unknown tool", () => {
  expect(getToolLabel("some_unknown_tool", {}, false)).toBe("some_unknown_tool");
});

test("getToolLabel returns raw toolName when args are missing path", () => {
  expect(getToolLabel("str_replace_editor", { command: "create" }, false)).toBe("str_replace_editor");
});

test("getToolLabel returns raw toolName when args is null", () => {
  expect(getToolLabel("str_replace_editor", null, false)).toBe("str_replace_editor");
});

// ─── ToolInvocationBadge component ───────────────────────────────────────────

test("renders spinner and in-progress label for partial-call state", () => {
  const toolInvocation: ToolInvocation = {
    state: "partial-call",
    toolCallId: "1",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/src/App.jsx" },
  };

  const { container } = render(<ToolInvocationBadge toolInvocation={toolInvocation} />);

  expect(screen.getByText("Creating App.jsx")).toBeDefined();
  expect(container.querySelector("svg")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("renders spinner and in-progress label for call state", () => {
  const toolInvocation: ToolInvocation = {
    state: "call",
    toolCallId: "1",
    toolName: "str_replace_editor",
    args: { command: "str_replace", path: "/src/App.jsx" },
  };

  const { container } = render(<ToolInvocationBadge toolInvocation={toolInvocation} />);

  expect(screen.getByText("Editing App.jsx")).toBeDefined();
  expect(container.querySelector("svg")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("renders green dot and done label for result state", () => {
  const toolInvocation: ToolInvocation = {
    state: "result",
    toolCallId: "1",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/src/App.jsx" },
    result: "Success",
  };

  const { container } = render(<ToolInvocationBadge toolInvocation={toolInvocation} />);

  expect(screen.getByText("Created App.jsx")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

test("renders green dot even when result is falsy", () => {
  const toolInvocation: ToolInvocation = {
    state: "result",
    toolCallId: "1",
    toolName: "str_replace_editor",
    args: { command: "view", path: "/src/App.jsx" },
    result: "",
  };

  const { container } = render(<ToolInvocationBadge toolInvocation={toolInvocation} />);

  expect(screen.getByText("Read App.jsx")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
});

test("renders file_manager rename done label with arrow", () => {
  const toolInvocation: ToolInvocation = {
    state: "result",
    toolCallId: "2",
    toolName: "file_manager",
    args: { command: "rename", path: "/src/Old.tsx", new_path: "/src/New.tsx" },
    result: { success: true },
  };

  render(<ToolInvocationBadge toolInvocation={toolInvocation} />);
  expect(screen.getByText("Renamed Old.tsx → New.tsx")).toBeDefined();
});

test("renders fallback toolName for unknown tool", () => {
  const toolInvocation: ToolInvocation = {
    state: "call",
    toolCallId: "3",
    toolName: "some_future_tool",
    args: {},
  };

  render(<ToolInvocationBadge toolInvocation={toolInvocation} />);
  expect(screen.getByText("some_future_tool")).toBeDefined();
});

test("badge wrapper has expected CSS classes", () => {
  const toolInvocation: ToolInvocation = {
    state: "call",
    toolCallId: "4",
    toolName: "str_replace_editor",
    args: { command: "view", path: "/src/App.jsx" },
  };

  const { container } = render(<ToolInvocationBadge toolInvocation={toolInvocation} />);
  const badge = container.firstChild as HTMLElement;

  expect(badge.className).toContain("inline-flex");
  expect(badge.className).toContain("items-center");
  expect(badge.className).toContain("bg-neutral-50");
  expect(badge.className).toContain("rounded-lg");
  expect(badge.className).toContain("font-mono");
  expect(badge.className).toContain("border-neutral-200");
});
