export function youtubeId(url = "") {
  const m = url.match(/(?:youtu\.be\/|v=)([\w-]{11})/);
  return m ? m[1] : null;
}

export function thumbUrl(url = "") {
  const id = youtubeId(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : "";
}

export function embedUrl(url = "") {
  const id = youtubeId(url);
  if (id) return `https://www.youtube.com/embed/${id}`;
  const v = url.match(/vimeo\.com\/(\d+)/);
  return v ? `https://player.vimeo.com/video/${v[1]}` : "";
}
