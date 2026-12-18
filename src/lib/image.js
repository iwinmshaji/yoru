const PAGE_WIDTHS = [640, 960, 1280, 1600];

function withTransformation(url, transformation) {
  if (!url || !url.includes('/upload/')) return url;
  return url.replace('/upload/', `/upload/${transformation}/`);
}

export function coverUrl(url, width = 360) {
  return withTransformation(url, `c_fill,g_auto,ar_2:3,w_${width},f_auto,q_auto`);
}

export function coverSrcSet(url, width = 360) {
  return `${coverUrl(url, width)} 1x, ${coverUrl(url, width * 2)} 2x`;
}

export function bannerUrl(url) {
  return withTransformation(url, 'c_limit,w_1800,f_auto,q_auto');
}

export function thumbUrl(url, width = 240) {
  return withTransformation(url, `c_limit,w_${width},f_auto,q_auto`);
}

export function pageUrl(url, width = 1280) {
  return withTransformation(url, `c_limit,w_${width},f_auto,q_auto:best`);
}

export function pageSrcSet(url) {
  return PAGE_WIDTHS.map((width) => `${pageUrl(url, width)} ${width}w`).join(', ');
}
