// CodeLove network links for the footer, grouped. Every site is listed here, so admin t.js (syncFooter) has
// nothing to add; it only hides the sites switched off in admin.codelove.in → Network.
export type NetSite = { name: string; host: string; desc: string };
export type NetGroup = { title: string; sites: NetSite[] };

export const NETWORK_GROUPS: NetGroup[] = [
  {
    title: "3D & Design",
    sites: [
      { name: "VectorIcons", host: "icons.codelove.in", desc: "4,100+ SVG icons, CSS loaders & UI blocks" },
      { name: "HDRI Studio", host: "hdri.codelove.in", desc: "Free CC0 3D HDRI skies & lighting" },
      { name: "PBR Textures", host: "pbr-textures.codelove.in", desc: "1,080+ seamless CC0 PBR textures" },
      { name: "3D Models", host: "models.codelove.in", desc: "Free GLB / GLTF 3D models" },
    ],
  },
  {
    title: "Audio & AI",
    sites: [
      { name: "Audio to Text", host: "audiototext.codelove.in", desc: "Transcribe audio & video with timestamps" },
      { name: "Audio Translator", host: "audiotranslator.codelove.in", desc: "Translate voice & video to English" },
      { name: "Noise Remover", host: "noiseremover.codelove.in", desc: "Remove background noise from audio" },
      { name: "AI Video Maker", host: "videomaker.codelove.in", desc: "Cartoon & AI story videos" },
    ],
  },
  {
    title: "Video",
    sites: [
      { name: "Video Cut", host: "videocut.codelove.in", desc: "Trim clips & make Shorts" },
      { name: "Video to GIF", host: "videotogif.codelove.in", desc: "Convert MP4 to GIF" },
      { name: "Video to Images", host: "videotoimages.codelove.in", desc: "Extract HD frames from video" },
      { name: "Satisfying Maker", host: "satisfying-video-maker.codelove.in", desc: "Physics ASMR video studio" },
    ],
  },
  {
    title: "Creators",
    sites: [
      { name: "Link in Bio", host: "linkinbio.codelove.in", desc: "Free creator bio page" },
      { name: "Minisites", host: "minisites.codelove.in", desc: "Instant landing pages" },
      { name: "UTubeFlow", host: "utubeflow.codelove.in", desc: "YouTube workflow tools" },
      { name: "Webly", host: "webly.codelove.in", desc: "Website analytics & SEO audit" },
    ],
  },
  {
    title: "Games & Apps",
    sites: [
      { name: "3D Games", host: "games.codelove.in", desc: "Free 3D browser games" },
      { name: "VOLTARC", host: "voltarc.codelove.in", desc: "3,000+ HTML5 arcade games" },
      { name: "JavaPlay", host: "javaplay.codelove.in", desc: "Classic J2ME games emulator" },
      { name: "CodeLove Apps", host: "apps.codelove.in", desc: "Free Android apps & games" },
    ],
  },
  {
    title: "More tools",
    sites: [
      { name: "CodeLove", host: "codelove.in", desc: "Main hub · all free tools" },
      { name: "Toolkit", host: "toolkit.codelove.in", desc: "Image, PDF & file converters" },
      { name: "Downloader", host: "downloader.codelove.in", desc: "Save reels & social clips" },
      { name: "Gowtham", host: "gowtham.codelove.in", desc: "Creator portfolio" },
    ],
  },
];

export const NETWORK_COUNT = NETWORK_GROUPS.reduce((n, g) => n + g.sites.length, 0);
