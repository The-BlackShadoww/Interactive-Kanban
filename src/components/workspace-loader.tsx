"use client";

import dynamic from "next/dynamic";

/** The workspace only runs in the browser. The server sends this placeholder instead. */
export const WorkspaceLoader = dynamic(
  () => import("./workspace").then((module) => module.Workspace),
  { ssr: false, loading: () => <p role="status">Loading the board…</p> },
);
