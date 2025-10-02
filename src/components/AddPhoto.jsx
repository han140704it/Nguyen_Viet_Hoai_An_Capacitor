
import React, { useState } from 'react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { v4 as uuidv4 } from 'uuid'; 
import { usePhotoStorage } from '../hooks/usePhotoStorage';
import { Capacitor} from '@capacitor/core'; 

export function AddPhoto() {
  const { addPhoto } = usePhotoStorage();
  const [title, setTitle] = useState('');
  const [isProcessing, setIsProcessing] = useState(false); 

  const takeAndSavePhoto = async () => {
    if (isProcessing) return; 
    setIsProcessing(true); 

    try {
      const photo = await Camera.getPhoto({
        resultType: CameraResultType.Uri, 
        source: CameraSource.Camera,
        quality: 90,
      });

      if (photo.webPath) {
        const response = await fetch(photo.webPath);
        const blob = await response.blob();
        const filename = uuidv4() + '.png';
        
        // --- LOGIC LƯU FILE MỚI ---
        const platform = Capacitor.getPlatform();
        let pathForImage = null;
        let imageUri = null;
        let relativePath = null;
        
        if (platform === 'web') {
            await Filesystem.writeFile({
              path: filename,
              data: blob,
              directory: Directory.Data, 
            });
            imageUri = photo.webPath; 
            relativePath = `assets/${filename}`; 
            pathForImage = photo.webPath; 
        } else {
            const savedFile = await Filesystem.writeFile({
              path: filename,
              data: blob,
              directory: Directory.Data, 
            });
            
            const webviewPathResult = await Filesystem.getUri({
                directory: Directory.Data,
                path: filename,
            });

            pathForImage = savedFile.uri; 
            imageUri = webviewPathResult.uri; 
            relativePath = `assets/${filename}`; 
        }

        const newPhoto = {
          id: uuidv4(),
          filepath: pathForImage, 
          webviewPath: imageUri, 
          relativePath: relativePath,
          title: title || `Ảnh ngày ${new Date().toLocaleDateString()}`,
          date: Date.now(),
        };
        
        await addPhoto(newPhoto); 
        setTitle(''); 
      }
      
    } catch (e) {
      console.error('Lỗi khi chụp hoặc lưu ảnh:', e);
      alert('Đã xảy ra lỗi khi thêm ảnh. Vui lòng thử lại.');
    } finally {
        setIsProcessing(false); 
    }
  };

  return (
    <div>
      <input 
        type="text" 
        value={title} 
        onChange={(e) => setTitle(e.target.value)} 
        placeholder="Nhập tiêu đề nhật ký" 
        disabled={isProcessing} 
      />
      <button onClick={takeAndSavePhoto} disabled={isProcessing}>
        {isProcessing ? 'Đang lưu...' : 'Chụp & Lưu Ảnh 📸'}
      </button>
    </div>
  );
}