"use client";

import dynamic from "next/dynamic";
import { WorkspaceSkeleton } from "./workspace-skeleton";

/** The workspace only runs in the browser. The server sends the skeleton instead. */
export const WorkspaceLoader = dynamic(
  () => import("./workspace").then((module) => module.Workspace),
  { ssr: false, loading: WorkspaceSkeleton },
);
