import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev uniquement : autorise un téléphone du réseau local à charger les
  // scripts du serveur de dev (http://192.168.x.x:3007).
  allowedDevOrigins: ["192.168.*.*"],
};

export default nextConfig;
