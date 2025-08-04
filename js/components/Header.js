function Header() {
    try {
        const [isOnline, setIsOnline] = React.useState(navigator.onLine);

        React.useEffect(() => {
            const handleOnline = () => setIsOnline(true);
            const handleOffline = () => setIsOnline(false);

            window.addEventListener('online', handleOnline);
            window.addEventListener('offline', handleOffline);

            return () => {
                window.removeEventListener('online', handleOnline);
                window.removeEventListener('offline', handleOffline);
            };
        }, []);

        return (
            <header data-name="header" className="bg-green-600 text-white p-4">
                <div className="text-center">
                    <h1 data-name="title" className="text-2xl font-bold mb-1">
                        MUJERES CAMBIANDO SU MUNDO
                    </h1>
                    <h2 data-name="subtitle" className="text-lg mb-2">
                        Inventario de Plantas
                    </h2>
                    <div className="text-sm opacity-90">
                        <p>AMEPN • MCC</p>
                        <p className="text-xs">Con apoyo de ONU Mujeres</p>
                    </div>
                </div>
                <div data-name="connection-status" 
                     className={`offline-badge ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}>
                    {isOnline ? 'En línea' : 'Fuera de línea'}
                </div>
            </header>
        );
    } catch (error) {
        console.error('Header component error:', error);
        reportError(error);
        return null;
    }
}
