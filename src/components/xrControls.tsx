import { useEffect, useState } from "react";
import { useLanguage } from "@/features/i18n/language";
import type { Viewer } from "@/features/vrmViewer/viewer";
import type { ImmersiveMode } from "@/features/vrmViewer/xrPresentation";

export function XrControls({ viewer }: { viewer: Viewer }) {
  const { text } = useLanguage();
  const [supported, setSupported] = useState({ vr: false, ar: false });
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const xr = navigator.xr;
    if (!xr) return;

    let revision = 0;
    const check = async () => {
      const request = ++revision;
      const [vr, ar] = await Promise.all([
        xr.isSessionSupported("immersive-vr").catch(() => false),
        xr.isSessionSupported("immersive-ar").catch(() => false),
      ]);
      if (request === revision) setSupported({ vr, ar });
    };

    void check();
    xr.addEventListener("devicechange", check);
    return () => {
      revision++;
      xr.removeEventListener("devicechange", check);
    };
  }, []);

  const start = async (mode: ImmersiveMode) => {
    setBusy(true);
    setFailed(false);
    try {
      await viewer.startXR(mode, () => setBusy(false));
    } catch {
      setBusy(false);
      setFailed(true);
    }
  };

  const buttonClass = "rounded-8 bg-primary px-16 py-8 font-bold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-gray-500 disabled:opacity-70";

  return (
    <div className="absolute right-0 top-80 z-10 sm:top-0 m-24 text-right">
      <div className="flex flex-wrap justify-end gap-8">
        <button type="button" className={buttonClass} disabled={busy || !supported.vr}
          onClick={() => void start("immersive-vr")}>{text.startVr}</button>
        <button type="button" className={buttonClass} disabled={busy || !supported.ar}
          onClick={() => void start("immersive-ar")}>{text.startAr}</button>
      </div>
      {failed && <p role="alert" className="mt-8 rounded-8 bg-white px-16 py-8 text-black">{text.xrFailed}</p>}
    </div>
  );
}
