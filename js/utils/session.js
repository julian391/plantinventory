const initSession = async (username, userType = 'general') => {
    try {
        const location = await getLocation();
        const sessionData = {
            username,
            userType,
            location,
            startTime: new Date().toISOString(),
            active: true
        };
        
        localStorage.setItem('currentSession', JSON.stringify(sessionData));
        return sessionData;
    } catch (error) {
        console.error('Error initializing session:', error);
        throw error;
    }
};

const getActiveSession = () => {
    const sessionData = localStorage.getItem('currentSession');
    return sessionData ? JSON.parse(sessionData) : null;
};

const endSession = () => {
    localStorage.removeItem('currentSession');
};

const isSessionActive = () => {
    return !!getActiveSession();
};
