
type VideoPlayerProps = {
  url: string;
  className?: string;
};

function VideoPlayer({ url, className }: VideoPlayerProps) {
  return (
    <video
      src={url}
      className={className}
      controls
      playsInline
      preload="metadata"
      style={{
        maxWidth: "100%",
        maxHeight: "600px",
      }}
    >
      Your browser does not support video playback.
    </video>
  );
}

export default VideoPlayer;
