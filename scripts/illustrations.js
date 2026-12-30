// 使用内嵌图片，离线打开时也能将插画绘制到导出画布。
function illustrate(scenes, version = 0, portraitImage = null) {
  for (const el of document.querySelectorAll('[data-art]')) {
    const key = el.dataset.art;
    const source = key === 'figure' ? portraitImage : brandArt[key] || scenes[key];
    if (!source) throw new Error('找不到插画 ' + key);
    const uri = Array.isArray(source) ? source[version] : source;
    if (el.tagName === 'SOURCE') el.srcset = uri;
    else el.src = uri;
  }
}
