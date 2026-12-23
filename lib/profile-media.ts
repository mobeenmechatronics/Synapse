// Only small, locally compressed raster images are allowed in demo profiles.
export const validProfileImage = (value: string) =>
  !value ||
  (value.length <= 200000 &&
    /^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/.test(value));
