import type { MetadataRoute } from "next";

// Lets phones add the site to the home screen. No offline mode: the map needs the network.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Table for One",
    short_name: "Table for One",
    description: "Quiet places to eat on your own in Sydney.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icon/512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
