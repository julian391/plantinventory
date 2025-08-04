function ExportOptions({ plants, onRefresh }) {
    try {
        const [exporting, setExporting] = React.useState(false);
        const [compressing, setCompressing] = React.useState(false);
        const [message, setMessage] = React.useState('');

        const handleExportExcel = async (userType = null) => {
            setExporting(true);
            setMessage('');
            try {
                await convertToExcel(plants, userType);
                const typeLabel = userType === 'amepn' ? 'AMEPN' : 
                                userType === 'mcc' ? 'MCC' : 'todos los datos';
                setMessage(`✅ Archivo Excel exportado exitosamente (${typeLabel})`);
            } catch (error) {
                setMessage('❌ Error al exportar: ' + error.message);
            } finally {
                setExporting(false);
            }
        };

        const handleCompressImages = async () => {
            setCompressing(true);
            setMessage('');
            try {
                const compressedCount = await compressIdentifiedPlantImages();
                setMessage(`✅ ${compressedCount} imágenes comprimidas exitosamente`);
                if (onRefresh) onRefresh();
            } catch (error) {
                setMessage('❌ Error al comprimir: ' + error.message);
            } finally {
                setCompressing(false);
            }
        };

        const identifiedPlants = plants.filter(p => p.identification);
        const hasLargeImages = plants.some(p => p.identification && p.photo && 
            calculateImageSize(p.photo) > 1.5);
        
        // Count by user type
        const amepnCount = plants.filter(p => p.userType === 'amepn').length;
        const mccCount = plants.filter(p => p.userType === 'mcc').length;
        const generalCount = plants.filter(p => p.userType === 'general' || !p.userType).length;

        return (
            <div data-name="export-options" className="bg-white rounded-lg shadow p-4 mb-4">
                <h3 className="text-lg font-medium mb-4">📊 Opciones de Exportación</h3>
                
                <div className="space-y-3">
                    <button
                        onClick={() => handleExportExcel()}
                        disabled={exporting || plants.length === 0}
                        className="w-full bg-green-600 text-white px-4 py-3 rounded-lg disabled:bg-gray-400 font-medium"
                    >
                        {exporting ? '📤 Exportando...' : '📊 Exportar Todos los Datos'}
                    </button>

                    {amepnCount > 0 && (
                        <button
                            onClick={() => handleExportExcel('amepn')}
                            disabled={exporting}
                            className="w-full bg-purple-600 text-white px-4 py-3 rounded-lg disabled:bg-gray-400 font-medium"
                        >
                            📊 Exportar Solo AMEPN ({amepnCount})
                        </button>
                    )}

                    {mccCount > 0 && (
                        <button
                            onClick={() => handleExportExcel('mcc')}
                            disabled={exporting}
                            className="w-full bg-blue-600 text-white px-4 py-3 rounded-lg disabled:bg-gray-400 font-medium"
                        >
                            📊 Exportar Solo MCC ({mccCount})
                        </button>
                    )}

                    {hasLargeImages && (
                        <button
                            onClick={handleCompressImages}
                            disabled={compressing}
                            className="w-full bg-orange-600 text-white px-4 py-3 rounded-lg disabled:bg-gray-400 font-medium"
                        >
                            {compressing ? '🔄 Comprimiendo...' : '🗜️ Comprimir Imágenes (2MP)'}
                        </button>
                    )}
                </div>

                {message && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm">{message}</p>
                    </div>
                )}

                <div className="mt-4 text-sm text-gray-600">
                    <p>📋 Total: {plants.length} plantas</p>
                    <p>✅ Identificadas: {identifiedPlants.length}</p>
                    <p>⏳ Pendientes: {plants.length - identifiedPlants.length}</p>
                    <div className="mt-2 space-y-1">
                        <p className="text-purple-600">👥 AMEPN: {amepnCount} registros</p>
                        <p className="text-blue-600">👥 MCC: {mccCount} registros</p>
                        <p className="text-gray-600">👤 Generales: {generalCount} registros</p>
                    </div>
                </div>
            </div>
        );
    } catch (error) {
        console.error('ExportOptions component error:', error);
        reportError(error);
        return null;
    }
}
