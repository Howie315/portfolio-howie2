import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { MouseEvent, PointerEvent } from "react";
import type { ProjectImage } from "../../data/projects";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { isWebGLSupported } from "../../utils/webgl";
import VisualBoundary from "./VisualBoundary";
import "./ProjectGallery.css";

const ProjectPreview = lazy(
  () => import("../three/ProjectPreview/ProjectPreview"),
);
export interface ProjectGalleryProps {
  images: ReadonlyArray<ProjectImage>;
  title: string;
  variant: "fitness" | "messaging";
}
const captionsByVariant = {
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
} as const;

export default function ProjectGallery({
  images,
  title,
  variant,
}: ProjectGalleryProps) {
  const [index, setIndex] = useState(Math.min(1, images.length - 1));
  const [openImage, setOpenImage] = useState<ProjectImage | null>(null);
  const [caption, setCaption] = useState("");
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [eligible, setEligible] = useState(false);
  const region = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const invalidate = useRef<() => void>(() => {});
  const webGLStatus = useRef<boolean | null>(null);
  const reduced = usePrefersReducedMotion();
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => {
    setFailed(true);
    setReady(false);
  }, []);
  const onInvalidate = useCallback((callback: () => void) => {
    invalidate.current = callback;
  }, []);
  useEffect(() => {
    const target = region.current;
    if (!target) return;
    let intersects = false;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = (): void => {
      const active = intersects && document.visibilityState === "visible";
      setVisible(active);
      if (active && fine.matches && !reduced)
        webGLStatus.current ??= isWebGLSupported();
      setEligible(fine.matches && !reduced && webGLStatus.current === true);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        intersects = Boolean(entry?.isIntersecting);
        sync();
      },
      { threshold: 0.05 },
    );
    observer.observe(target);
    fine.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      fine.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [reduced]);
  const show3D = eligible && visible && !failed && !reduced;
  useEffect(() => {
    if (!show3D) setReady(false);
  }, [show3D]);
  const selected = images[index];
  const label = captionsByVariant[variant][index] ?? `${title} screen`;
  const dialogRef = useCallback((dialog: HTMLDialogElement | null) => {
    if (!dialog) return;
    dialog.showModal();
    return () => {
      const button = opener.current;
      queueMicrotask(() => {
        if (button?.isConnected) button.focus();
      });
    };
  }, []);
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>): void => {
    if (!show3D || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointer.current = {
      x: ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      y: -(((event.clientY - bounds.top) / bounds.height) * 2 - 1),
    };
    invalidate.current();
  };
  const closeBackdrop = (event: MouseEvent<HTMLDialogElement>): void => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  };
  if (!selected) return null;
  return (
    <div className={`project-gallery project-gallery--${variant}`} ref={region}>
      <div className="project-gallery__heading">
        <span aria-live="polite">{label}</span>
        <span aria-hidden="true">Open full image ↗</span>
      </div>
      <button
        className={`project-gallery__image-button${show3D && ready ? " is-3d-ready" : ""}`}
        type="button"
        aria-label={`View ${selected.alt}`}
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          pointer.current = { x: 0, y: 0 };
          invalidate.current();
        }}
        onClick={(event) => {
          opener.current = event.currentTarget;
          setCaption(label);
          setOpenImage(selected);
        }}
      >
        <img
          className="project-gallery__selected-image"
          src={selected.src}
          alt={selected.alt}
          decoding="async"
          loading="lazy"
        />
        {show3D ? (
          <VisualBoundary onFailure={onFailure}>
            <Suspense fallback={null}>
              <ProjectPreview
                images={images}
                selectedIndex={index}
                onReady={onReady}
                onFailure={onFailure}
                pointer={pointer}
                onInvalidate={onInvalidate}
              />
            </Suspense>
          </VisualBoundary>
        ) : null}
      </button>
      <div
        className="project-gallery__thumbnails"
        role="group"
        aria-label={`Choose a ${title} screen`}
      >
        {images.map((image, imageIndex) => (
          <button
            type="button"
            key={image.src}
            aria-pressed={index === imageIndex}
            aria-label={`Preview ${image.alt}`}
            onClick={() => setIndex(imageIndex)}
          >
            <img src={image.src} alt="" loading="lazy" decoding="async" />
            <span>{captionsByVariant[variant][imageIndex] ?? "Screen"}</span>
          </button>
        ))}
      </div>
      {openImage ? (
        <dialog
          className="project-gallery__dialog"
          aria-label={`${title} screenshot`}
          ref={dialogRef}
          onClick={closeBackdrop}
          onClose={() => setOpenImage(null)}
        >
          <div className="project-gallery__dialog-content">
            <div className="project-gallery__dialog-heading">
              <div>
                <p>{title}</p>
                <h2>{caption}</h2>
              </div>
              <button
                type="button"
                autoFocus
                aria-label="Close screenshot"
                className="project-gallery__close"
                onClick={(event) =>
                  event.currentTarget.closest("dialog")?.close()
                }
              >
                ×
              </button>
            </div>
            <img
              className="project-gallery__full-image"
              src={openImage.src}
              alt={openImage.alt}
            />
          </div>
        </dialog>
      ) : null}
    </div>
  );
}
