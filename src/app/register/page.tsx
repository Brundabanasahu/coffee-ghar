import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";
import { HERO_PHOTO } from "../../../prisma/photos";

export const metadata: Metadata = { title: "Create account" };
export default function Page() {
  return <Suspense><AuthForm mode="register" photo={HERO_PHOTO} /></Suspense>;
}
