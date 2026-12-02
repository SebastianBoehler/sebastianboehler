import Image from "next/image"

export const quadrupedDemo = "https://www.sunderlabs.com/results#mobility"
const uifoSource = "https://github.com/artificial-scientist-lab/Learn2Design-2026/blob/main/media/UIFO.png"

export function QuadrupedArtifact() {
  return (
    <figure className="folio-media work-artifact work-artifact--scene">
      <div className="work-artifact__frame">
        <Image src="/work/wheeled-quadruped.webp" width={1150} height={650}
          sizes="(max-width: 46rem) 91vw, (max-width: 80rem) 33vw, 600px"
          alt="A simulated wheeled quadruped steps up to a raised warehouse platform." />
      </div>
      <figcaption>
        Wheeled quadruped · Sunderlabs simulation replay
        <span className="work-artifact__credit">Adapted <a href="https://huggingface.co/datasets/nvidia/simready-assets">NVIDIA SimReady</a> props, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></span>
      </figcaption>
    </figure>
  )
}

export function InterferometerArtifact() {
  return (
    <figure className="folio-media work-artifact work-artifact--diagram">
      <div className="work-artifact__frame">
        <Image src="/work/learn2design-uifo-examples.webp" width={1994} height={939}
          sizes="(max-width: 46rem) 91vw, (max-width: 80rem) 36vw, 650px"
          alt="Two public example interferometer designs lay lasers, optical components and detectors out along networks of intersecting paths." />
      </div>
      <figcaption>Example topologies, cropped from the <a href={uifoSource}>organizers’ diagram</a> · <a href="/work/learn2design-figure-license.txt">MIT</a></figcaption>
    </figure>
  )
}

export function FusionArtifact() {
  return (
    <figure className="folio-media work-artifact work-artifact--plot">
      <div className="work-artifact__frame">
        <Image src="/research/fusion-equilibrium.png" width={1080} height={1350}
          sizes="(max-width: 46rem) 65vw, 250px"
          alt="Predicted poloidal flux in an anonymised MAST plasma shot. Coloured contours are bounded by the last closed flux surface." />
      </div>
      <figcaption>Predicted flux contours · MAST test shot</figcaption>
    </figure>
  )
}
