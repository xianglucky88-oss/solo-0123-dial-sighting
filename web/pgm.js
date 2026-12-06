export async function readPgm(file) {
  if (!file || file.size > 1300000) throw new Error('请选择不超过 1.3 MB 的 PGM');
  const bytes = new Uint8Array(await file.arrayBuffer());
  let at = 0;
  const space = v => v === 32 || (v >= 9 && v <= 13);
  function token() {
    for (;;) {
      while (space(bytes[at])) at++;
      if (bytes[at] !== 35) break;
      while (at < bytes.length && bytes[at] !== 10 && bytes[at] !== 13) at++;
    }
    const start = at;
    while (at < bytes.length && !space(bytes[at]) && bytes[at] !== 35) at++;
    if (at - start > 12) throw new Error('PGM 标记无效');
    return String.fromCharCode(...bytes.subarray(start, at));
  }
  function integer() {
    const text = token();
    if (!/^\d+$/u.test(text)) throw new Error('PGM 整数无效');
    return Number(text);
  }
  const kind = token();
  if (kind !== 'P2' && kind !== 'P5') throw new Error('仅支持 P2 或 P5 PGM');
  const width = integer(), height = integer(), limit = integer();
  if (width < 8 || height < 8 || width > 384 || height > 384 || limit < 1 || limit > 255) throw new Error('PGM 尺寸或最大灰度超出范围');
  let values;
  if (kind === 'P2') {
    values = Array.from({ length: width * height }, integer);
    if (token()) throw new Error('仅支持单帧 PGM');
  } else {
    if (!space(bytes[at])) throw new Error('P5 缺少数据分隔符');
    at += bytes[at] === 13 && bytes[at + 1] === 10 && bytes.length - at === width * height + 2 ? 2 : 1;
    if (bytes.length - at !== width * height) throw new Error('P5 像素数量不符');
    values = [...bytes.subarray(at)];
  }
  if (values.some(value => value > limit)) throw new Error('PGM 中有超出最大灰度的像素');
  return { width, height, pixels: values.map(value => Math.round(value * 255 / limit)) };
}
