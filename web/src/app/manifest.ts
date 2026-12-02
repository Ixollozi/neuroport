import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "НейроПорт Узбекистан",
    short_name: "НейроПорт",
    description:
      "Транслингвальная нейростимуляция для реабилитации. Официальный дилер НейроПорт в Узбекистане.",
    start_url: "/ru",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: "ru",
    icons: [
      { src: "/favicon.ico", sizes: "any", type: "image/x-icon" },
      { src: "/media/logo.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
