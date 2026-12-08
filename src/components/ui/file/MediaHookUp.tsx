import FileLoader from "./FileLoader";
import ImageViewer from "./ImageViewer";
import VideoPlayer from "./VideoPlayer";
import AudioPlayer from "./AudioPlayer";
import PDFViewer from "./PDFViewer";
import TextViewer from "./TextViewer";

type MediaHookUpProp = {
  url: string;
};

function MediaHookUp({ url }: MediaHookUpProp) {
  return (
    <FileLoader url={url}>
      {(fileUrl, contentType) => {
        if (contentType.startsWith("image/")) {
          return <ImageViewer url={fileUrl} displayMode="media" />;
        }

        if (contentType.startsWith("video/")) {
          return <VideoPlayer url={fileUrl} />;
        }

        if (contentType.startsWith("audio/")) {
          return <AudioPlayer url={fileUrl} />;
        }

        if (contentType === "application/pdf") {
          return <PDFViewer url={fileUrl} />;
        }

        if (
          contentType.startsWith("text/") ||
          contentType === "application/json" ||
          contentType === "application/xml" ||
          contentType === "application/javascript"
        ) {
          return (
            <TextViewer
              url={fileUrl}
              sourceUrl={url}
              contentType={contentType}
            />
          );
        }

        return <p>Unsupported file type: {contentType || "Unknown"}</p>;
      }}
    </FileLoader>
  );
}

export default MediaHookUp;
