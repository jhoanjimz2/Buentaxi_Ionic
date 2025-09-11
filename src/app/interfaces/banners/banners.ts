export interface RespBanners {
  message?: string;
  data?:    Banner[];
}

export interface Banner {
  id?:             number;
  title?:          null;
  image?:          string;
  link?:           string;
  status?:         number;
  created_at?:     null;
  updated_at?:     null;
  full_image_url?: string;
}
