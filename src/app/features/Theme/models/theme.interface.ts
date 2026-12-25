// A background illustration that can be set on a playlist to support the theme of the service
export interface ThemeInterface {
  id: string; // Stored on the playlist document (playlist.theme)
  label: string;
  image: string; // Path of the SVG served from /public/themes
}
