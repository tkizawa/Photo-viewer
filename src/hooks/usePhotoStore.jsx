import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { get, set, del } from 'idb-keyval';

const PhotoContext = createContext(null);

export function PhotoProvider({ children }) {
  const [photos, setPhotos] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [history, setHistory] = useState([]);

  // Load history on mount
  useEffect(() => {
    get('folderHistory').then((val) => {
      if (val) setHistory(val);
    });
  }, []);

  const addPhotos = useCallback((newFiles) => {
    const newPhotos = Array.from(newFiles).map((file) => ({
      id: crypto.randomUUID(),
      url: URL.createObjectURL(file),
      name: file.name,
      file: file,
    }));
    setPhotos((prev) => [...prev, ...newPhotos]);
  }, []);

  const removePhoto = useCallback((id) => {
    setPhotos((prev) => {
      const newPhotos = prev.filter((p) => p.id !== id);
      const p = prev.find(p => p.id === id);
      if (p) URL.revokeObjectURL(p.url);
      return newPhotos;
    });
    if (currentIndex !== null) {
      setCurrentIndex(null);
    }
  }, [currentIndex]);

  const verifyPermission = async (fileHandle, readWrite) => {
    const options = {};
    if (readWrite) {
      options.mode = 'readwrite';
    }
    if ((await fileHandle.queryPermission(options)) === 'granted') {
      return true;
    }
    if ((await fileHandle.requestPermission(options)) === 'granted') {
      return true;
    }
    return false;
  };

  const loadPhotosFromHandler = async (dirHandle) => {
    const newPhotos = [];
    for await (const entry of dirHandle.values()) {
      if (entry.kind === 'file') {
        const file = await entry.getFile();
        if (file.type.startsWith('image/')) {
          newPhotos.push({
            id: crypto.randomUUID(),
            url: URL.createObjectURL(file),
            name: file.name,
            file: file,
          });
        }
      }
    }
    return newPhotos;
  };

  const addToHistory = async (handle) => {
    const newHistory = [handle, ...history.filter(h => h.name !== handle.name)].slice(0, 5);
    setHistory(newHistory);
    await set('folderHistory', newHistory);
  };

  const loadFolder = useCallback(async () => {
    try {
      const dirHandle = await window.showDirectoryPicker();
      const newPhotos = await loadPhotosFromHandler(dirHandle);

      // Clear current photos and set new ones (folder view mode)
      // Or should we append? "Folder loading" usually implies viewing that folder.
      // Let's replace for now to keep it clean, or maybe ask? 
      // User said "Folder specific loading", implying switching context.
      setPhotos((prev) => {
        prev.forEach(p => URL.revokeObjectURL(p.url)); // Cleanup
        return newPhotos;
      });

      await addToHistory(dirHandle);
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Failed to load folder:', err);
      }
    }
  }, [history]); // history dependency for filtering

  const loadFromHistory = useCallback(async (handle) => {
    const hasPermission = await verifyPermission(handle);
    if (!hasPermission) return;

    const newPhotos = await loadPhotosFromHandler(handle);
    setPhotos((prev) => {
      prev.forEach(p => URL.revokeObjectURL(p.url));
      return newPhotos;
    });
    // Move to top of history
    await addToHistory(handle);
  }, [history]);

  const clearHistory = useCallback(async () => {
    await del('folderHistory');
    setHistory([]);
  }, []);

  const openViewer = useCallback((index) => {
    setCurrentIndex(index);
  }, []);

  const closeViewer = useCallback(() => {
    setCurrentIndex(null);
  }, []);

  const navigateNext = useCallback(() => {
    setCurrentIndex((prev) => (prev !== null && prev < photos.length - 1 ? prev + 1 : prev));
  }, [photos.length]);

  const navigatePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
  }, []);

  return (
    <PhotoContext.Provider
      value={{
        photos,
        currentIndex,
        history,
        addPhotos,
        removePhoto,
        loadFolder,
        loadFromHistory,
        clearHistory,
        openViewer,
        closeViewer,
        navigateNext,
        navigatePrev,
      }}
    >
      {children}
    </PhotoContext.Provider>
  );
}

export function usePhotoStore() {
  const context = useContext(PhotoContext);
  if (!context) {
    throw new Error('usePhotoStore must be used within a PhotoProvider');
  }
  return context;
}
