const checkConnectivity = () => {
    return navigator.onLine;
};

const initOfflineSupport = () => {
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            fetch('/sw.js')
                .then(response => {
                    if (response.headers.get('Content-Type').includes('application/javascript')) {
                        return navigator.serviceWorker.register('/sw.js');
                    }
                    throw new Error('Service worker has incorrect MIME type');
                })
                .then(registration => {
                    console.log('ServiceWorker registration successful');
                })
                .catch(error => {
                    console.error('ServiceWorker registration failed:', error);
                });
        });
    }
};

const syncDataWhenOnline = async () => {
    if (!checkConnectivity()) {
        return;
    }

    try {
        const plants = await getPlantRecords();
        const unidentifiedPlants = plants.filter(p => !p.identification);
        
        for (const plant of unidentifiedPlants) {
            try {
                // Use web component for identification when online
                const plantnetElement = document.createElement('ai-taxonomist');
                plantnetElement.setAttribute('apikey', '2b103McS4Rs5cVcuZS9e2ObBKe');
                plantnetElement.setAttribute('lang', 'es');
                plantnetElement.setAttribute('mode', 'uploadpreview');
                plantnetElement.setAttribute('image', plant.photo);
                plantnetElement.setAttribute('organ', plant.plantPart);

                document.body.appendChild(plantnetElement);

                const identification = await new Promise((resolve, reject) => {
                    plantnetElement.addEventListener('identification', (event) => {
                        resolve(event.detail);
                    });
                    plantnetElement.addEventListener('error', (event) => {
                        reject(new Error(event.detail.message));
                    });
                });

                document.body.removeChild(plantnetElement);

                if (identification && identification.results && identification.results.length > 0) {
                    const bestMatch = identification.results[0];
                    await updatePlantRecord(plant.id, {
                        ...plant,
                        identification: {
                            scientificName: bestMatch.species.scientificNameWithoutAuthor,
                            scientificNameWithAuthor: bestMatch.species.scientificName,
                            family: bestMatch.species.family.scientificNameWithoutAuthor,
                            genus: bestMatch.species.genus.scientificNameWithoutAuthor,
                            commonNames: bestMatch.species.commonNames || [],
                            probability: bestMatch.score,
                            gbif: bestMatch.gbif?.id || null
                        }
                    });
                }
            } catch (error) {
                console.error(`Error identifying plant ${plant.id}:`, error);
            }
        }
    } catch (error) {
        console.error('Error syncing data:', error);
    }
};

window.addEventListener('online', syncDataWhenOnline);
