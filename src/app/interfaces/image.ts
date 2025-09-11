export interface RequestUploadImage {
  image:   File;
  path:    string;
}
export interface ResponseUploadImage {
  message: string;
  url:     string;
  disk:    string;
  path:    string;
}
