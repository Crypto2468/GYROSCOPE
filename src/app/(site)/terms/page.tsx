/**
 * TERMS OF USE (/terms) — TEMPLATE TEXT. Have it reviewed before launch.
 */
import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "Terms of use", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <LegalPage label="Legal" title="Terms of use" updated="17 December 2026">
      <h2>Using this website</h2>
      <p>The content on this site is general information about training and nutrition. It is not medical advice. Speak to a doctor before starting a new exercise or nutrition programme, especially if you have a health condition or injury.</p>
      <h2>Results</h2>
      <p>Results vary between individuals. Transformation stories on this site that are marked as demonstration content are illustrative examples, not real client outcomes.</p>
      <h2>Coaching services</h2>
      <p>Coaching is provided under a separate client agreement, which you will receive before you start.</p>
      <h2>Intellectual property</h2>
      <p>The Performance Elite name, logo and site content belong to Performance Elite unless stated otherwise. Photography is licensed from its creators.</p>
    </LegalPage>
  );
}
