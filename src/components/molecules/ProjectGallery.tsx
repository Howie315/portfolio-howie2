import {
  startTransition,
  ViewTransition,
  useCallback,
  useRef,
  useState,
} from "react";
import type { MouseEvent } from "react";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import type { ProjectImage } from "../../data/projects";
import "./ProjectGallery.css";

export interface ProjectGalleryProps {
  images: ReadonlyArray<ProjectImage>;
  title: string;
  variant: "fitness" | "messaging";
}

const captionsByVariant: Record<
  ProjectGalleryProps["variant"],
  ReadonlyArray<string>
> = {
  fitness: [
    "Account access",
    "Training dashboard",
    "Workout timer",
    "Activity calendar",
  ],
  messaging: [
    "Account access",
    "Care team overview",
    "Patient details",
    "Patient conversation",
  ],
};

const ProjectGallery = ({
  images,
  title,
  variant,
}: ProjectGalleryProps): React.JSX.Element => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [selectedImage, setSelectedImage] = useState<ProjectImage | null>(null);
  const [selectedCaption, setSelectedCaption] = useState("");
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useCallback((dialog: HTMLDialogElement | null) => {
    if (!dialog) {
      return undefined;
    }

    dialog.showModal();

    return () => {
      dialog.close();
      openerRef.current?.focus();
    };
  }, []);

  const openImage = (
    image: ProjectImage,
    caption: string,
    opener: HTMLButtonElement,
  ): void => {
    openerRef.current = opener;

    if (prefersReducedMotion) {
      setSelectedCaption(caption);
      setSelectedImage(image);
      return;
    }

    startTransition(() => {
      setSelectedCaption(caption);
      setSelectedImage(image);
    });
  };

  const closeDialog = (event: MouseEvent<HTMLDialogElement>): void => {
    if (event.target === event.currentTarget) {
      event.currentTarget.close();
    }
  };

  return (
    <>
      <div
        className={`portfolio-work__images portfolio-work__images--${variant}`}
      >
        {images.map((image, index) => {
          const caption =
            captionsByVariant[variant][index] ??
            `${title} screenshot ${index + 1}`;

          return (
            <figure
              className="portfolio-work__screen"
              key={`${image.src}-${image.alt}`}
            >
              <button
                aria-label={`View ${image.alt}`}
                className="project-gallery__image-button"
                onClick={(event) =>
                  openImage(image, caption, event.currentTarget)
                }
                type="button"
              >
                <img
                  alt={image.alt}
                  decoding="async"
                  height={480}
                  loading="lazy"
                  src={image.src}
                  width={640}
                />
                <span className="project-gallery__expand" aria-hidden="true">
                  ↗
                </span>
              </button>
              <figcaption className="project-gallery__caption">
                {caption}
              </figcaption>
            </figure>
          );
        })}
      </div>

      {selectedImage ? (
        <dialog
          aria-label={`${title} screenshot`}
          className="project-gallery__dialog"
          onClick={closeDialog}
          onClose={() => setSelectedImage(null)}
          ref={dialogRef}
        >
          <ViewTransition
            default="none"
            enter={prefersReducedMotion ? "none" : "project-gallery-enter"}
            exit={prefersReducedMotion ? "none" : "project-gallery-exit"}
          >
            <div className="project-gallery__dialog-content">
              <div className="project-gallery__dialog-heading">
                <div>
                  <p>{title}</p>
                  <h2>{selectedCaption}</h2>
                </div>
                <button
                  autoFocus
                  aria-label="Close screenshot"
                  className="project-gallery__close"
                  onClick={(event) =>
                    event.currentTarget.closest("dialog")?.close()
                  }
                  type="button"
                >
                  <span aria-hidden="true">×</span>
                </button>
              </div>
              <img
                alt={selectedImage.alt}
                className="project-gallery__full-image"
                decoding="async"
                src={selectedImage.src}
              />
            </div>
          </ViewTransition>
        </dialog>
      ) : null}
    </>
  );
};

export default ProjectGallery;
