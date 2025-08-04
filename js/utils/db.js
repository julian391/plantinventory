const dbName = 'plantInventoryDB';
const dbVersion = 1;

const initDB = () => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(dbName, dbVersion);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            
            if (!db.objectStoreNames.contains('plants')) {
                const plantStore = db.createObjectStore('plants', { keyPath: 'id', autoIncrement: true });
                plantStore.createIndex('timestamp', 'timestamp');
            }
            
            if (!db.objectStoreNames.contains('user')) {
                db.createObjectStore('user', { keyPath: 'id' });
            }
        };
    });
};

const savePlantRecord = async (plantData) => {
    try {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['plants'], 'readwrite');
            const store = transaction.objectStore('plants');
            const request = store.add(plantData);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    } catch (error) {
        console.error('Error saving plant record:', error);
        throw error;
    }
};

const getPlantRecords = async () => {
    try {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['plants'], 'readonly');
            const store = transaction.objectStore('plants');
            const request = store.getAll();
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    } catch (error) {
        console.error('Error getting plant records:', error);
        throw error;
    }
};

const saveUser = async (userData) => {
    try {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['user'], 'readwrite');
            const store = transaction.objectStore('user');
            const request = store.put({ id: 1, ...userData });
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    } catch (error) {
        console.error('Error saving user:', error);
        throw error;
    }
};

const getUser = async () => {
    try {
        const db = await initDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(['user'], 'readonly');
            const store = transaction.objectStore('user');
            const request = store.get(1);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    } catch (error) {
        console.error('Error getting user:', error);
        throw error;
    }
};

const getDatabaseSize = async () => {
    try {
        const plants = await getPlantRecords();
        const user = await getUser();
        
        // Convert data to string to estimate size
        const dataString = JSON.stringify({ plants, user });
        const sizeInBytes = new Blob([dataString]).size;
        
        // Convert to MB with 2 decimal places
        const sizeInMB = (sizeInBytes / (1024 * 1024)).toFixed(2);
        return sizeInMB;
    } catch (error) {
        console.error('Error calculating database size:', error);
        throw error;
    }
};

const getDatabaseLocation = () => {
    return `indexedDB://${window.location.hostname}/${dbName}`;
};
