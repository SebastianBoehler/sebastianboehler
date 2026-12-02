import Image from "next/image"

export function BrazenFigure({ detail = false, priority = false }: { detail?: boolean; priority?: boolean }) {
  return (
    <figure className="folio-media brazen-figure">
      <Image
        src={detail ? "/work/brazen-contact.webp" : "/work/brazen-workbench.webp"}
        width={detail ? 1008 : 1440}
        height={detail ? 586 : 936}
        sizes="(max-width: 46rem) 91vw, (max-width: 85rem) 52vw, 660px"
        alt={detail
          ? "Close view of the robot’s brass peg aligned above a hole in a blue test plate."
          : "A white Panda robot replays a peg-insertion trial at a simulated workbench."}
        priority={priority}
      />
      <figcaption className="brazen-figure__caption">
        <span>Brazen · Panda peg-insertion replay</span>
        <span>Adapted <a href="https://huggingface.co/datasets/nvidia/simready-assets">NVIDIA SimReady</a> props, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></span>
      </figcaption>
    </figure>
  )
}
