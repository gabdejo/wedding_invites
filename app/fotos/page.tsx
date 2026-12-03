import type { Metadata } from "next";
import PhotoUpload from "@/components/PhotoUpload";
import es from "@/content/es";

export const metadata: Metadata = { title: "Fotos · Sol & Gabriel", robots: { index: false, follow: false } };

export default function Fotos() {
  return <PhotoUpload content={es.photos} />;
}
