function convertToExcel(plants, filterByUserType = null) {
    try {
        // Filter plants by user type if specified
        let filteredPlants = plants;
        if (filterByUserType) {
            filteredPlants = plants.filter(p => p.userType === filterByUserType);
        }

        // Create CSV content (Excel can open CSV files)
        const headers = [
            'Fecha',
            'Hora', 
            'Usuario',
            'Tipo de Usuario',
            'Organización',
            'Latitud',
            'Longitud',
            'Parte de Planta',
            'Nombre Científico',
            'Nombre con Autor',
            'Familia',
            'Género',
            'Nombres Comunes (Español)',
            'Otros Nombres Comunes',
            'Nombre Común Local (Usuario)',
            'Probabilidad (%)',
            'GBIF ID'
        ];

        const csvRows = [headers.join(',')];

        const getUserTypeLabel = (userType) => {
            const types = {
                'general': 'Usuario General',
                'amepn': 'AMEPN',
                'mcc': 'MCC'
            };
            return types[userType] || 'Usuario General';
        };

        filteredPlants.forEach(plant => {
            const date = new Date(plant.timestamp);
            const spanishNames = plant.identification?.spanishNames?.join('; ') || '';
            const otherNames = plant.identification?.commonNames?.join('; ') || '';
            
            const row = [
                date.toLocaleDateString(),
                date.toLocaleTimeString(),
                plant.username || 'N/A',
                getUserTypeLabel(plant.userType),
                plant.userType === 'amepn' ? 'Asociación de Mujeres Emprendedoras de Piedras Negras' :
                plant.userType === 'mcc' ? 'Movimiento Campesino de Cajibío' : 'Externa',
                plant.location?.latitude || 'N/A',
                plant.location?.longitude || 'N/A',
                getPartLabel(plant.plantPart),
                plant.identification?.scientificName || 'Pendiente',
                plant.identification?.scientificNameWithAuthor || 'Pendiente',
                plant.identification?.family || 'Pendiente',
                plant.identification?.genus || 'Pendiente',
                spanishNames || 'No disponible',
                otherNames || 'No disponible',
                plant.userCommonName || 'No aportado',
                plant.identification ? Math.round(plant.identification.probability * 100) : 'Pendiente',
                plant.identification?.gbif || 'N/A'
            ];
            
            // Escape commas and quotes in CSV
            const escapedRow = row.map(field => {
                const str = String(field);
                if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                    return `"${str.replace(/"/g, '""')}"`;
                }
                return str;
            });
            
            csvRows.push(escapedRow.join(','));
        });

        const csvContent = csvRows.join('\n');
        
        // Add BOM for proper Excel encoding
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvContent], { 
            type: 'text/csv;charset=utf-8;' 
        });
        
        // Create download link with user type suffix
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        
        const suffix = filterByUserType ? `-${filterByUserType}` : '';
        link.download = `inventario-plantas${suffix}-${new Date().toISOString().split('T')[0]}.csv`;
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up
        URL.revokeObjectURL(url);
        
        return true;
    } catch (error) {
        console.error('Error exporting to Excel:', error);
        throw error;
    }
}

function getPartLabel(part) {
    const labels = {
        'leaf': 'Hojas',
        'hoja': 'Hojas',
        'hojas': 'Hojas',
        'flower': 'Flores',
        'flor': 'Flores',
        'flores': 'Flores',
        'bark': 'Corteza/Tallo',
        'corteza': 'Corteza/Tallo',
        'tallo': 'Corteza/Tallo',
        'fruit': 'Fruto',
        'fruto': 'Fruto',
        'frutos': 'Fruto',
        'habit': 'Hábito general',
        'habito': 'Hábito general',
        'hábito': 'Hábito general'
    };
    return labels[part] || part;
}
