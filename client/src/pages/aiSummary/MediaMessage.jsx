import React, { useEffect, useState } from "react";
import api from "../../services/api.js";

const MediaMessage = ({ id, media }) => {
  const [url, setUrl] = useState("");

  useEffect(() => {
    let objectUrl;
    let active = true;
    api
      .get(`/telegram/media/${id}`, { responseType: "blob" })
      .then((res) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(res.data);
        setUrl(objectUrl);
      })
      .catch(() => {});
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [id]);

  if (!url) return <p className="text-xs">Loading {media.kind}...</p>;
  if (["photo", "sticker"].includes(media.kind))
    return <img src={url} alt={media.kind} className="max-h-60 rounded-lg" />;
  if (["video", "video_note", "animation"].includes(media.kind))
    return <video src={url} controls className="max-h-60 rounded-lg" />;
  if (["voice", "audio"].includes(media.kind))
    return <audio src={url} controls />;
  return (
    <a href={url} download={media.fileName || "file"} className="underline">
      {media.fileName || "Download file"}
    </a>
  );
};

export default MediaMessage;
