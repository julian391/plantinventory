function InventoryApp() {
    try {
        return <InventoryCatalog />;
    } catch (error) {
        console.error('InventoryApp error:', error);
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p className="text-red-500">Error al cargar la aplicación</p>
            </div>
        );
    }
}

const inventoryRoot = ReactDOM.createRoot(document.getElementById('inventory-root'));
inventoryRoot.render(<InventoryApp />);