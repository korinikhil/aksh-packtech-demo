import Image from "next/image";
import { render } from "@/lib/site";

/** A studio render of a machine or pack. Swap the file in /public/renders for a real photo and nothing else changes. */
export default function Shot({
  art,
  alt = "",
  sizes = "(min-width: 1024px) 30vw, 80vw",
  className = "",
  priority = false,
  reflect = false,
}: {
  art: string;
  alt?: string;
  sizes?: string;
  className?: string;
  priority?: boolean;
  reflect?: boolean;
}) {
  return (
    <div className={className}>
      <Image src={render(art)} alt={alt} fill sizes={sizes} priority={priority} className={`object-contain object-bottom drop-shadow-[0_30px_30px_rgba(0,0,0,0.55)] ${reflect ? "reflect" : ""}`} />
    </div>
  );
}
