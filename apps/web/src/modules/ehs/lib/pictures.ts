/** Longer than this a picture only makes the print slow: it is about 250 dots per inch over the width of a page. */
const longest = 1800;

/** A picture as it is printed: read completely, upright, on white and no larger than paper needs. Refused when it cannot be shown. */
export async function printablePicture(blob: Blob): Promise<Blob> {
  const picture = await createImageBitmap(blob);
  try {
    const scale = Math.min(1, longest / Math.max(picture.width, picture.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(picture.width * scale)); canvas.height = Math.max(1, Math.round(picture.height * scale));
    const paper = canvas.getContext("2d");
    if (!paper) throw new Error("This picture cannot be drawn here.");
    paper.fillStyle = "#fff"; paper.fillRect(0, 0, canvas.width, canvas.height);
    paper.drawImage(picture, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => { canvas.toBlob((drawn) => { if (drawn) resolve(drawn); else reject(new Error("This picture cannot be drawn here.")); }, "image/jpeg", 0.88); });
  } finally { picture.close(); }
}
