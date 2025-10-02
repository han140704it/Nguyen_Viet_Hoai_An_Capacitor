// File: usePhotoStorage.js

import { useState, useEffect, useCallback } from 'react';
import { Preferences } from '@capacitor/preferences';
import { Filesystem, Directory } from '@capacitor/filesystem';

const PHOTO_STORAGE_KEY = 'photos';

export function usePhotoStorage() {
  const [photos, setPhotos] = useState([]);
  const [updateTrigger, setUpdateTrigger] = useState(0); 
  
  const loadPhotos = useCallback(async () => {
    const { value } = await Preferences.get({ key: PHOTO_STORAGE_KEY });
    const photosFromStorage = value ? JSON.parse(value) : [];
    setPhotos(photosFromStorage); 
  }, [updateTrigger]); 
 
  useEffect(() => {
    loadPhotos();
  }, [loadPhotos]);
  const savePhotos = async (photosToSave) => {
    await Preferences.set({
      key: PHOTO_STORAGE_KEY,
      value: JSON.stringify(photosToSave),
    });
    setUpdateTrigger(prev => prev + 1); 
  };
  
  
  const addPhoto = async (photo) => {
    const { value } = await Preferences.get({ key: PHOTO_STORAGE_KEY });
    const currentPhotos = value ? JSON.parse(value) : [];
    const newPhotos = [photo, ...currentPhotos]; 
    await savePhotos(newPhotos);
  };
  const deletePhoto = async (photo) => {
    try {
        const filename = photo.filepath.substring(photo.filepath.lastIndexOf('/') + 1);

        await Filesystem.deleteFile({
            path: filename,
            directory: Directory.Data,
        });
        console.log(`Đã xóa file: ${filename}`);
    } catch (e) {
        console.error('Lỗi khi xóa file ảnh:', e);
    }
    
    const { value } = await Preferences.get({ key: PHOTO_STORAGE_KEY });
    const currentPhotos = value ? JSON.parse(value) : [];
    
    const newPhotos = currentPhotos.filter(p => p.id !== photo.id);
    await savePhotos(newPhotos); 
  };
  const editTitle = async (id, newTitle) => {
    const { value } = await Preferences.get({ key: PHOTO_STORAGE_KEY });
    const currentPhotos = value ? JSON.parse(value) : [];
    
    const newPhotos = currentPhotos.map(p => 
      p.id === id ? { ...p, title: newTitle } : p
    );
    await savePhotos(newPhotos); 
  }

  return { photos, addPhoto, deletePhoto, editTitle };
}