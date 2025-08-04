function compressImageTo2MP(base64Image) {
    return new Promise((resolve, reject) => {
        try {
            const img = new Image();
            img.src = base64Image;
            
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                // Calculate dimensions for 2MP (approximately 1600x1200)
                const targetPixels = 2000000; // 2 megapixels
                const currentPixels = img.width * img.height;
                
                if (currentPixels <= targetPixels) {
                    // Image is already 2MP or smaller
                    resolve(base64Image);
                    return;
                }
                
                // Calculate scale factor
                const scaleFactor = Math.sqrt(targetPixels / currentPixels);
                const newWidth = Math.floor(img.width * scaleFactor);
                const newHeight = Math.floor(img.height * scaleFactor);
                
                canvas.width = newWidth;
                canvas.height = newHeight;
                
                // Draw and compress
                ctx.drawImage(img, 0, 0, newWidth, newHeight);
                
                // Compress to JPEG with 0.7 quality for 2MP target
                const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
                resolve(compressedBase64);
            };
            
            img.onerror = (error) => {
                reject(new Error('Error loading image for compression'));
            };
        } catch (error) {
            reject(error);
        }
    });
}

async function compressIdentifiedPlantImages() {
    try {
        const plants = await getPlantRecords();
        let compressedCount = 0;
        
        for (const plant of plants) {
            // Only compress images of identified plants
            if (plant.identification && plant.photo) {
                try {
                    const originalSize = calculateImageSize(plant.photo);
                    
                    // Only compress if image is larger than 2MP worth of data
                    if (parseFloat(originalSize) > 1.5) { // ~1.5MB threshold
                        const compressedImage = await compressImageTo2MP(plant.photo);
                        const newSize = calculateImageSize(compressedImage);
                        
                        // Update plant record with compressed image
                        const updatedPlant = { ...plant, photo: compressedImage };
                        await updatePlantRecord(plant.id, updatedPlant);
                        
                        compressedCount++;
                        console.log(`Compressed plant ${plant.id}: ${originalSize}MB → ${newSize}MB`);
                    }
                } catch (error) {
                    console.error(`Error compressing plant ${plant.id}:`, error);
                }
            }
        }
        
        return compressedCount;
    } catch (error) {
        console.error('Error in batch image compression:', error);
        throw error;
    }
}

function calculateImageSize(base64Image) {
    const base64Length = base64Image.length - (base64Image.indexOf(',') + 1);
    const sizeInBytes = (base64Length * 3) / 4;
    return (sizeInBytes / 1024 / 1024).toFixed(2); // Size in MB
}
