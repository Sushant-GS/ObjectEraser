export const getMarkupMask = ({ markupLayerRef }) => {
    if (markupLayerRef.current) {
        const markupCanvas = markupLayerRef.current;
        const ctx = markupCanvas.getContext('2d');

        const imageData = ctx.getImageData(0, 0, markupCanvas.width, markupCanvas.height);
        const data = imageData.data;

        const mask = new Array(markupCanvas.width * markupCanvas.height);

        for (let i = 0 ; i < data.length ; i += 4) {
            const index = i / 4;
            mask[index] = data[i + 3] > 0 ? 1 : 0; // Check alpha channel
        }

        return mask;
    }
}