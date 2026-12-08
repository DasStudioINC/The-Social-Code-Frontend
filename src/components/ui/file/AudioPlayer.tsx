import FileLoader from "./FileLoader";

type AudioPlayerProps = {
  url: string;
  className?: string;
};

function AudioPlayer({ url, className }: AudioPlayerProps) {
  return (
    <FileLoader url={url}>
      {(fileUrl) => <audio src={fileUrl} controls className={className} />}
    </FileLoader>
  );
}

export default AudioPlayer;
