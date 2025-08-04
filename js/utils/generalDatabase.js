const GENERAL_DB_OBJECT_TYPE = 'general-plant-data';

const uploadPlantDataToGeneral = async (plants) => {
    try {
        const identifiedPlants = plants.filter(p => p.identification);
        const unsentPlants = await filterUnsentPlants(identifiedPlants);
        
        if (unsentPlants.length === 0) {
            return 0;
        }
        
        let uploadedCount = 0;
        
        for (const plant of unsentPlants) {
            try {
                const textData = {
                    timestamp: plant.timestamp,
                    username: plant.username,
                    location: plant.location,
                    plantPart: plant.plantPart,
                    identification: plant.identification,
                    deviceId: getDeviceId(),
                    localId: plant.id || generatePlantId(plant)
                };
                
                await trickleCreateObject(GENERAL_DB_OBJECT_TYPE, textData);
                await markPlantAsSent(plant);
                uploadedCount++;
                
                // Add delay between uploads to avoid rate limiting
                if (uploadedCount < unsentPlants.length) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            } catch (error) {
                console.error(`Error uploading plant ${plant.id}:`, error);
                // Mark as sent locally even if upload fails to avoid retries
                await markPlantAsSent(plant);
            }
        }
        
        // Track upload only if at least one plant was uploaded
        if (uploadedCount > 0) {
            try {
                await trackDataUpload();
            } catch (trackError) {
                console.error('Error tracking upload:', trackError);
                // Don't throw error for tracking failure
            }
        }
        
        return uploadedCount;
    } catch (error) {
        console.error('Error uploading to general database:', error);
        // Don't throw error - allow app to continue functioning
        return 0;
    }
};

const filterUnsentPlants = async (plants) => {
    try {
        const sentPlants = getSentPlants();
        return plants.filter(plant => {
            const plantId = plant.id || generatePlantId(plant);
            return !sentPlants.includes(plantId);
        });
    } catch (error) {
        console.error('Error filtering unsent plants:', error);
        return plants; // Return all plants if filtering fails
    }
};

const generatePlantId = (plant) => {
    // Generate consistent ID based on plant data
    const dataString = `${plant.timestamp}-${plant.username}-${plant.location?.latitude}-${plant.location?.longitude}`;
    return btoa(dataString).replace(/[^a-zA-Z0-9]/g, '').substring(0, 16);
};

const markPlantAsSent = async (plant) => {
    try {
        const plantId = plant.id || generatePlantId(plant);
        const sentPlants = getSentPlants();
        
        if (!sentPlants.includes(plantId)) {
            sentPlants.push(plantId);
            localStorage.setItem('sentPlants', JSON.stringify(sentPlants));
        }
    } catch (error) {
        console.error('Error marking plant as sent:', error);
    }
};

const getSentPlants = () => {
    try {
        const sent = localStorage.getItem('sentPlants');
        return sent ? JSON.parse(sent) : [];
    } catch (error) {
        console.error('Error getting sent plants:', error);
        return [];
    }
};

const getGeneralDatabaseStats = async () => {
    try {
        const result = await trickleListObjects(GENERAL_DB_OBJECT_TYPE, 1000, true);
        const totalRecords = result.items.length;
        
        // Estimate storage usage (text only, ~1KB per record)
        const estimatedSizeKB = totalRecords * 1;
        const estimatedSizeMB = estimatedSizeKB / 1024;
        
        // Assume 100MB free storage limit
        const freeStorageLimit = 100;
        const storageUsagePercent = (estimatedSizeMB / freeStorageLimit) * 100;
        
        return {
            totalRecords,
            estimatedSizeMB: estimatedSizeMB.toFixed(2),
            storageUsagePercent: Math.round(storageUsagePercent),
            freeStorageLimit
        };
    } catch (error) {
        console.error('Error getting general database stats:', error);
        // Return default values when API is not available
        return {
            totalRecords: 0,
            estimatedSizeMB: '0.00',
            storageUsagePercent: 0,
            freeStorageLimit: 100,
            error: true
        };
    }
};

const trackDataUpload = async () => {
    try {
        const deviceId = getDeviceId();
        const uploadRecord = {
            deviceId,
            timestamp: new Date().toISOString(),
            action: 'data_upload'
        };
        
        await trickleCreateObject('upload-tracking', uploadRecord);
        await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
        console.error('Error tracking upload:', error);
    }
};

const getUploadStats = async () => {
    try {
        const result = await trickleListObjects('upload-tracking', 1000, true);
        const uniqueDevices = [...new Set(result.items.map(item => item.objectData.deviceId))];
        
        return {
            totalUploads: result.items.length,
            uniqueDevices: uniqueDevices.length
        };
    } catch (error) {
        console.error('Error getting upload stats:', error);
        // Return default values when API is not available
        return {
            totalUploads: 0,
            uniqueDevices: 0,
            error: true
        };
    }
};

const getDeviceId = () => {
    let deviceId = localStorage.getItem('deviceId');
    if (!deviceId) {
        deviceId = 'device-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('deviceId', deviceId);
    }
    return deviceId;
};

const downloadGeneralDatabase = async () => {
    try {
        const result = await trickleListObjects(GENERAL_DB_OBJECT_TYPE, 10000, true);
        
        if (!result.items || result.items.length === 0) {
            throw new Error('No hay datos disponibles para descargar');
        }
        
        // Create CSV content
        const headers = [
            'Fecha',
            'Hora',
            'Usuario',
            'Latitud',
            'Longitud',
            'Parte de Planta',
            'Nombre Científico',
            'Familia',
            'Género',
            'Nombres Españoles',
            'Probabilidad (%)',
            'GBIF ID'
        ];
        
        const csvRows = [headers.join(',')];
        
        result.items.forEach(item => {
            const data = item.objectData;
            const date = new Date(data.timestamp);
            
            const row = [
                date.toLocaleDateString(),
                date.toLocaleTimeString(),
                data.username || 'N/A',
                data.location?.latitude || 'N/A',
                data.location?.longitude || 'N/A',
                data.plantPart || 'N/A',
                data.identification?.scientificName || 'N/A',
                data.identification?.family || 'N/A',
                data.identification?.genus || 'N/A',
                data.identification?.spanishNames?.join('; ') || 'N/A',
                data.identification ? Math.round(data.identification.probability * 100) : 'N/A',
                data.identification?.gbif || 'N/A'
            ];
            
            csvRows.push(row.join(','));
        });
        
        const csvContent = csvRows.join('\n');
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
        
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `base-datos-general-${new Date().toISOString().split('T')[0]}.csv`;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
        
        // Track download with delay
        await new Promise(resolve => setTimeout(resolve, 500));
        await trackDataDownload();
        
        return true;
    } catch (error) {
        console.error('Error downloading general database:', error);
        throw new Error('Error al descargar. Intenta más tarde.');
    }
};

const trackDataDownload = async () => {
    try {
        const deviceId = getDeviceId();
        const downloadRecord = {
            deviceId,
            timestamp: new Date().toISOString(),
            action: 'data_download'
        };
        
        await trickleCreateObject('download-tracking', downloadRecord);
    } catch (error) {
        console.error('Error tracking download:', error);
    }
};
