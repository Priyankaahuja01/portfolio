import type { Metadata } from "next";
import { TrustCaseStudy } from "./trust-client";

export const metadata: Metadata = {
  title: "Trust in the Loop · Greenstand",
  description:
    "Designing the human verification layer for Greenstand's AI tree-matching system: the AI proposes a match, the reviewer decides, and every override teaches the model.",
};

export default function Page() {
  return <TrustCaseStudy />;
}
