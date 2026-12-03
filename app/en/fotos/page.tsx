import type { Metadata } from "next";
import PhotoUpload from "@/components/PhotoUpload";
import en from "@/content/en";

export const metadata: Metadata = { title: "Photos · Sol & Gabriel", robots: { index: false, follow: false } };

export default function Photos() {
  return <PhotoUpload content={en.photos} />;
}
