function artworkAvailability(work) {
  if (work.inStock) return ' <span class="art-availability">В наличии</span>';
  if (work.madeToOrder) return ' <span class="art-availability art-availability--order">На заказ</span>';
  return '';
}

function stagedArtwork(work) {
  const { photo, x, top, width } = work.staging;
  const position = `--art-x:${x}%;--art-top:${top}%;--art-width:${width}%`;
  const { frame } = work;
  let insert = `<img class="staged-canvas" src="${work.image}" alt="" loading="lazy" style="${position}">`;
  if (frame) {
    const [left, upper, right, lower] = frame.crop;
    const widthRatio = right - left;
    const heightRatio = lower - upper;
    const crop = `--frame-aspect:${frame.aspect};--frame-width:${100 / widthRatio}%;--frame-left:${-100 * left / widthRatio}%;--frame-top:${-100 * upper / heightRatio}%`;
    insert = `<span class="staged-framed" style="${position};${crop}">
      <img src="${frame.image}" alt="" loading="lazy">
    </span>`;
  }
  return `<span class="staged-artwork" role="img" aria-label="${work.title} в интерьере">
    <img src="${photo}" alt="" loading="lazy">
    ${insert}
  </span>`;
}
