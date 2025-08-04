function BatchOperations({ plants, onIdentifyAll, onRefreshList }) {
    try {
        const [processing, setProcessing] = React.useState(false);
        const [error, setError] = React.useState(null);

        const handleIdentifyAll = async () => {
            setProcessing(true);
            setError(null);
            try {
                await onIdentifyAll();
            } catch (err) {
                setError('Error al identificar plantas: ' + err.message);
            } finally {
                setProcessing(false);
            }
        };

        const handleExportExcel = () => {
            try {
                convertToExcel(plants);
            } catch (err) {
                setError('Error al exportar a Excel: ' + err.message);
            }
        };

        const handleShareWhatsApp = () => {
            try {
                shareViaWhatsApp(plants);
            } catch (err) {
                setError('Error al compartir por WhatsApp: ' + err.message);
            }
        };

        const pendingIdentification = plants.some(p => !p.identification);
        const hasIdentifiedPlants = plants.some(p => p.identification);

        return (
            <div data-name="batch-operations" className="p-4 bg-white shadow-sm rounded-lg mb-4">
                <h3 className="text-lg font-medium mb-4">Operaciones por Lote</h3>
                <div className="space-y-3">
                    {pendingIdentification && (
                        <button
                            onClick={handleIdentifyAll}
                            disabled={processing}
                            className="w-full bg-blue-600 text-white px-4 py-2 rounded disabled:bg-gray-400"
                        >
                            {processing ? 'Procesando...' : 'Identificar Todas las Plantas'}
                        </button>
                    )}
                    
                    <button
                        onClick={handleExportExcel}
                        className="w-full bg-green-600 text-white px-4 py-2 rounded"
                    >
                        Exportar a Excel
                    </button>

                    {hasIdentifiedPlants && (
                        <button
                            onClick={handleShareWhatsApp}
                            className="w-full bg-green-500 text-white px-4 py-2 rounded"
                        >
                            Compartir por WhatsApp
                        </button>
                    )}
                </div>
                {error && (
                    <div className="text-red-500 text-center mt-3">{error}</div>
                )}
            </div>
        );
    } catch (error) {
        console.error('BatchOperations component error:', error);
        reportError(error);
        return null;
    }
}
