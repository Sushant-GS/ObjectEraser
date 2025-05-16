function compress_arr(arr) {
    let cmp_arr = []
    let index = 0, state = 0, s_index = 0
    for(let i=0 ; i<arr.length ; i=i+1) {
        if(arr[i] != 0) {
            if(state === 1) {
                state = 0
                cmp_arr[index] = `z${s_index}`
                index = index + 1
                s_index = 0
            }
            cmp_arr[index] = arr[i]
            index = index + 1
        }
        else {
            if(state === 0) {
                state = 1
            }
            s_index = s_index + 1
        }
    }
    if(state === 1) {
        cmp_arr[index] = `z${s_index}`
    }
    return cmp_arr
}


export const getMarkupMask = ({ markupLayerRef }) => {
    if (markupLayerRef.current) {
        const markupCanvas = markupLayerRef.current;
        const ctx = markupCanvas.getContext('2d');

        const imageData = ctx.getImageData(0, 0, markupCanvas.width, markupCanvas.height);
        const data = imageData.data;
        console.log(data.length)
        console.log(markupCanvas.width, markupCanvas.height)
        const mask = new Array(markupCanvas.width * markupCanvas.height);
        
        let index = 0
        for (let i = 3 ; i < data.length ; i += 4) {
            mask[index] = data[i] > 0 ? 255 : 0;
            index = index + 1 
        }
        console.log(mask.length)
        console.log(mask)
        let mask_n = compress_arr(mask);
        console.log('new s', mask_n.length)
        return mask_n
    }
}