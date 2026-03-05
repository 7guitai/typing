import type { Metadata } from "next";
import TetrisGame from "./TetrisGame";

export const metadata: Metadata = {
  title: "テトリス",
  description: "スマホでも遊べるテトリスゲーム",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
};

export default function TetrisPage() {
  return <TetrisGame />;
}
