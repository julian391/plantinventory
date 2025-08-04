function compressImage(base64Image, maxWidth = 800) {
    return new Promise((resolve, reject) => {
        try {
            const img = new Image();
            img.src = base64Image;
            
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                let width = img.width;
                let height = img.height;
                
                if (width > maxWidth) {
                    height = (height * maxWidth) / width;
                    width = maxWidth;
                }
                
                canvas.width = width;
                canvas.height = height;
                
                ctx.drawImage(img, 0, 0, width, height);
                
                // Compress to JPEG with 0.8 quality for better API compatibility
                const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
                resolve(compressedBase64);
            };
            
            img.onerror = (error) => {
                reject(error);
            };
        } catch (error) {
            reject(error);
        }
    });
}

function calculateImageSize(base64Image) {
    const base64Length = base64Image.length - (base64Image.indexOf(',') + 1);
    const sizeInBytes = (base64Length * 3) / 4;
    return (sizeInBytes / 1024 / 1024).toFixed(2); // Size in MB
}

async function compressAndValidateImage(imageBase64) {
    try {
        // First compress the image
        const compressedImage = await compressImage(imageBase64, 1024);
        
        // Validate size (PlantNet has size limits)
        const sizeInMB = calculateImageSize(compressedImage);
        if (parseFloat(sizeInMB) > 20) {
            throw new Error('La imagen es demasiado grande. Máximo 20MB permitido.');
        }
        
        return compressedImage;
    } catch (error) {
        console.error('Error processing image:', error);
        throw error;
    }
}
