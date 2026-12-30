"use client";

import qrcode from "qrcode-generator";
import { useMemo, useSyncExternalStore } from "react";
import type { Dictionary } from "@/lib/dictionary";
import { buttonClass } from "./ButtonLink";

const noChange = () => () => {};
/** Empty squares around the code, which phones need to find it */
const margin = 4;

/** The dark squares of the code as one SVG shape, and how many squares wide it is. */
function draw(text: string) {
  const code = qrcode(0, "M");
  code.addData(text);
  code.make();
  const count = code.getModuleCount();
  let shape = "";
  for (let row = 0; row < count; row++) {
    for (let column = 0; column < count; column++) {
      if (code.isDark(row, column)) shape += `M${column + margin} ${row + margin}h1v1h-1z`;
    }
  }
  return { shape, width: count + margin * 2 };
}

type Props = { path: string; /** Name of the saved picture */ fileName: string; d: Dictionary };

/** The address of a page on this site as a QR code, which can be saved as a picture. Made in the browser, so the address goes nowhere. */
export function PageQr({ path, fileName, d }: Props) {
  // The address is known only in the browser, so the server leaves the place empty.
  const url = useSyncExternalStore(noChange, () => window.location.origin + path, () => "");
  const code = useMemo(() => (url ? draw(url) : undefined), [url]);

  function save() {
    if (!code) return;
    const scale = Math.ceil(800 / code.width);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = code.width * scale;
    const pen = canvas.getContext("2d");
    if (!pen) return;
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.scale(scale, scale);
    pen.fillStyle = "#000";
    pen.fill(new Path2D(code.shape));
    const link = document.createElement("a");
    link.download = `${fileName}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <div className="flex flex-col items-center gap-5 rounded-lg border border-line bg-white p-5 sm:flex-row">
      <div className="size-48 shrink-0">
        {code && (
          <svg id="page-qr" role="img" aria-label={d.pageCode} viewBox={`0 0 ${code.width} ${code.width}`} shapeRendering="crispEdges" className="size-full bg-white">
            <path d={code.shape} fill="#000" />
          </svg>
        )}
      </div>
      <div className="text-center sm:text-start">
        <h2 className="text-xl font-bold">{d.pageCode}</h2>
        <p className="mt-1 mb-4">{d.pageCodeText}</p>
        <button type="button" onClick={save} className={buttonClass}>{d.saveCode}</button>
      </div>
    </div>
  );
}
