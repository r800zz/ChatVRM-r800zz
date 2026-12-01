import { useLanguage } from "@/features/i18n/language";
import { Link } from "./link";

export function ProjectLinks() {
  const { lass } = useLanguage();
  return (
    <div className="mb-16">
      <Link url={`https://vr180g.com/?l=${lass}`} label="vr180g.com" />
      {" "}
      <Link url="https://www.youtube.com/@R800ZZ" label="R800ZZ" />
    </div>
  );
}
