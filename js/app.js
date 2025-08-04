function App() {
    try {
        const [session, setSession] = React.useState(getActiveSession());
        const [plants, setPlants] = React.useState([]);
        const [isOnline, setIsOnline] = React.useState(navigator.onLine);
        const [showSessionEndDialog, setShowSessionEndDialog] = React.useState(false);
        const [identificationProgress, setIdentificationProgress] = React.useState(0);
        const [currentPlantCount, setCurrentPlantCount] = React.useState(0);

        React.useEffect(() => {
            loadPlants();

            const handleOnline = () => setIsOnline(true);
            const handleOffline = () => setIsOnline(false);

            window.addEventListener('online', handleOnline);
            window.addEventListener('offline', handleOffline);

            return () => {
                window.removeEventListener('online', handleOnline);
                window.removeEventListener('offline', handleOffline);
            };
        }, []);

        const loadPlants = async () => {
            try {
                const savedPlants = await getPlantRecords();
                setPlants(savedPlants);
            } catch (error) {
                console.error('Error loading plants:', error);
            }
        };

        const handleStartSession = (sessionData) => {
            setSession(sessionData);
            setShowSessionEndDialog(false);
        };

        const handleEndSession = () => {
            endSession();
            setSession(null);
            setShowSessionEndDialog(true);
        };

        const handleIdentifyAll = async () => {
            if (!isOnline) {
                alert('Se requiere conexión a internet para identificar plantas');
                return;
            }

            setIdentificationProgress(0);
            setCurrentPlantCount(0);
            
            try {
                await identifyAllPlants(plants, (progress, count) => {
                    setIdentificationProgress(progress);
                    setCurrentPlantCount(count);
                });
                
                await loadPlants();
            } catch (error) {
                console.error('Error in identification process:', error);
            } finally {
                setIdentificationProgress(0);
                setCurrentPlantCount(0);
            }
        };

        const handlePlantSubmit = async (plantData) => {
            try {
                const currentSession = getActiveSession();
                if (!currentSession) {
                    throw new Error('No hay sesión activa');
                }

                const fullPlantData = {
                    ...plantData,
                    username: currentSession.username,
                    userType: currentSession.userType,
                    location: currentSession.location
                };

                await savePlantRecord(fullPlantData);
                await loadPlants();
            } catch (error) {
                console.error('Error handling plant submission:', error);
                throw error;
            }
        };

        return (
            <div data-name="app-container" className="min-h-screen bg-gray-100">
                <Header />
                <div className={`text-center p-2 ${isOnline ? 'bg-green-500' : 'bg-red-500'} text-white`}>
                    {isOnline ? 'En línea' : 'Fuera de línea'}
                </div>
                
                <SessionManager 
                    onStartSession={handleStartSession}
                    onEndSession={handleEndSession}
                />
                
                {/* MAIN CAMERA AND REGISTRATION SECTION - TOP PRIORITY */}
                {session && (
                    <div className="bg-white shadow-sm mb-4">
                        <div className="bg-green-600 text-white p-2 text-center font-medium">
                            📷 REGISTRAR NUEVA PLANTA
                        </div>
                        <PlantForm onSubmit={handlePlantSubmit} />
                    </div>
                )}

                {/* SECONDARY FEATURES BELOW */}
                <div className="container mx-auto px-4 space-y-4">
                    <DatabaseInfo 
                        plants={plants}
                        isOnline={isOnline}
                        onIdentifyAll={handleIdentifyAll}
                        identificationProgress={identificationProgress}
                        currentPlantCount={currentPlantCount}
                        hasActiveSession={!!session}
                    />

                    <GeneralDatabaseStatus 
                        plants={plants}
                        isOnline={isOnline}
                    />

                    <ExportOptions 
                        plants={plants}
                        onRefresh={loadPlants}
                    />
                    
                    {session ? (
                        <PlantList plants={plants.filter(p => p.username === session.username)} />
                    ) : (
                        <div className="text-center p-4">
                            {plants.length > 0 ? (
                                <PlantList plants={plants} />
                            ) : (
                                <p className="text-gray-500">Inicie sesión para comenzar a registrar plantas</p>
                            )}
                        </div>
                    )}
                </div>

                {showSessionEndDialog && (
                    <SessionEndDialog
                        onIdentifyAll={handleIdentifyAll}
                        onClose={() => setShowSessionEndDialog(false)}
                        isOnline={isOnline}
                    />
                )}

                <Footer />
                <Credits />
            </div>
        );
    } catch (error) {
        console.error('App component error:', error);
        reportError(error);
        return null;
    }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
