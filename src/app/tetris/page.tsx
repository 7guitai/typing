import type { Metadata, Viewport } from "next";
import TetrisGame from "./TetrisGame";

export const metadata: Metadata = {
  title: "テトリス",
  description: "スマホでも遊べるテトリスゲーム",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function TetrisPage() {
  return <TetrisGame />;
}
