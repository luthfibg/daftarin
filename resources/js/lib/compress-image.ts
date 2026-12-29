/** Memperkecil foto di browser sebelum diunggah. Data EXIF (termasuk GPS) ikut terbuang. */
export async function compressImage(file: File, maxSide = 1600): Promise<File> {
    const image = await createImageBitmap(file, {
        imageOrientation: 'from-image',
    });
    const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas
        .getContext('2d')
        ?.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();

    for (const quality of [0.82, 0.65, 0.5]) {
        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, 'image/jpeg', quality),
        );

        if (blob && blob.size <= 1024 * 1024) {
            return new File([blob], 'sampul.jpg', { type: 'image/jpeg' });
        }
    }

    throw new Error('Foto terlalu besar.');
}
