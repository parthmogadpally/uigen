"use client";

import { Loader2 } from "lucide-react";
import type { ToolInvocation } from "ai";

interface StrReplaceArgs {
  command: "view" | "create" | "str_replace" | "insert" | "undo_edit";
  path: string;
}

interface FileManagerArgs {
  command: "rename" | "delete";
  path: string;
  new_path?: string;
}

function isStrReplaceArgs(args: unknown): args is StrReplaceArgs {
  return (
    typeof args === "object" &&
    args !== null &&
    typeof (args as Record<string, unknown>).command === "string" &&
    typeof (args as Record<string, unknown>).path === "string"
  );
}

function isFileManagerArgs(args: unknown): args is FileManagerArgs {
  return (
    typeof args === "object" &&
    args !== null &&
    typeof (args as Record<string, unknown>).command === "string" &&
    typeof (args as Record<string, unknown>).path === "string"
  );
}

export function getFilename(path: string): string {
  return path.split(/[\\/]/).filter(Boolean).at(-1) ?? path;
}

export function getToolLabel(
  toolName: string,
  args: unknown,
  isDone: boolean
): string {
  if (toolName === "str_replace_editor" && isStrReplaceArgs(args)) {
    const file = getFilename(args.path);
    switch (args.command) {
      case "create":
        return isDone ? `Created ${file}` : `Creating ${file}`;
      case "str_replace":
        return isDone ? `Edited ${file}` : `Editing ${file}`;
      case "view":
        return isDone ? `Read ${file}` : `Reading ${file}`;
      case "insert":
        return isDone ? `Edited ${file}` : `Editing ${file}`;
      case "undo_edit":
        return isDone ? `Reverted ${file}` : `Reverting ${file}`;
    }
  }

  if (toolName === "file_manager" && isFileManagerArgs(args)) {
    const file = getFilename(args.path);
    switch (args.command) {
      case "delete":
        return isDone ? `Deleted ${file}` : `Deleting ${file}`;
      case "rename": {
        if (isDone && args.new_path) {
          const newFile = getFilename(args.new_path);
          return `Renamed ${file} → ${newFile}`;
        }
        return `Renaming ${file}`;
      }
    }
  }

  return toolName;
}

interface ToolInvocationBadgeProps {
  toolInvocation: ToolInvocation;
}

export function ToolInvocationBadge({ toolInvocation }: ToolInvocationBadgeProps) {
  const isDone = toolInvocation.state === "result";
  const label = getToolLabel(toolInvocation.toolName, toolInvocation.args, isDone);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
