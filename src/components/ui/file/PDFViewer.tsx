import FileLoader from "./FileLoader";

type PDFViewerProps = {
  url: string;
  className?: string;
};

function PDFViewer({ url, className }: PDFViewerProps) {
  return (
    <FileLoader url={url}>
      {(fileUrl) => (
        <iframe src={fileUrl} title="PDF Viewer" className={className} />
      )}
    </FileLoader>
  );
}

export default PDFViewer;
