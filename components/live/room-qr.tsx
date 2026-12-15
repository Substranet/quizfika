"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

export function RoomQr({ pin, alt }: { pin: string; alt: string }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const url = `${window.location.origin}/spela/${pin}`;
    let cancel = false;
    void QRCode.toDataURL(url, {
      margin: 1,
      width: 480,
      color: { dark: "#1a1204", light: "#fff6d8" },
    }).then((value) => {
      if (!cancel) setSrc(value);
    });
    return () => {
      cancel = true;
    };
  }, [pin]);

  return (
    <div
      role="img"
      aria-label={alt}
      className="mx-auto h-64 w-64 rounded-2xl bg-[#fff6d8] bg-contain bg-center bg-no-repeat p-3 sm:h-72 sm:w-72"
      style={src ? { backgroundImage: `url("${src}")` } : undefined}
    />
  );
}
