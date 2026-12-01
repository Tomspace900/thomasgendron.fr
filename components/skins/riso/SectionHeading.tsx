import { MisregisterTitle } from "./fx/MisregisterTitle";
import { cn } from "@/lib/cn";

type Props = {
  /** id de la section visée : le titre devient un lien partageable */
  id: string;
  number: string;
  title: string;
  layers?: [string, string];
  blend?: "multiply" | "screen";
  className?: string;
};

export function SectionHeading({
  id,
  number,
  title,
  layers,
  blend,
  className,
}: Props) {
  return (
    <div className={cn("mb-12 md:mb-16", className)}>
      <p className="mb-3 font-mono text-sm font-bold tracking-widest uppercase opacity-80">
        {number} -
      </p>
      <h2 className="display-title text-[clamp(2rem,7vw,6.5rem)] text-balance">
        <a href={`#${id}`} className="group inline-flex items-baseline gap-3">
          <MisregisterTitle
            as="span"
            text={title}
            layers={layers}
            blend={blend}
            drift={5}
          />
          <span
            aria-hidden
            className="font-mono text-lg opacity-0 transition-opacity group-hover:opacity-60 group-focus-visible:opacity-60 md:text-3xl"
          >
            #
          </span>
        </a>
      </h2>
    </div>
  );
}
