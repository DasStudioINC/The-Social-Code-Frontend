import FileLoader from "./FileLoader";

type ImageViewerProps = {
  url: string;
  alt?: string;
  className?: string;
  shape?: "circle" | "square";
  size?: number;
  displayMode?: "thumbnail" | "media";
};

function ImageViewer({
  url,
  alt = "Image",
  className,
  shape = "square",
  size = 150,
  displayMode = "thumbnail",
}: ImageViewerProps) {
  return (
    <FileLoader url={url}>
      {(fileUrl) => (
        <div
          className={
            displayMode === "media"
              ? "image-viewer-media"
              : "image-viewer-thumbnail"
          }
          style={
            displayMode === "media"
              ? undefined
              : {
                  width: size,
                  height: size,
                  overflow: "hidden",
                  borderRadius: shape === "circle" ? "50%" : "0",
                  flexShrink: 0,
                }
          }
        >
          <img
            src={fileUrl}
            alt={alt}
            className={className}
            style={
              displayMode === "media"
                ? {
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    objectPosition: "center",
                    display: "block",
                  }
                : {
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }
            }
          />
        </div>
      )}
    </FileLoader>
  );
}

export default ImageViewer;
