import { Share } from '@capacitor/share';
import React, { useState, useEffect } from 'react';
import { usePhotoStorage } from '../hooks/usePhotoStorage';
import { Capacitor} from '@capacitor/core';

export function PhotoGallery() {
  const { photos, deletePhoto, editTitle } = usePhotoStorage();
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');

  const getPhotoUrl = (photo) => {
    const platform = Capacitor.getPlatform();
    
    if (platform === 'web') {
        return photo.webviewPath; 
    } else if (photo.webviewPath) {
        return Capacitor.convertFileSrc(photo.webviewPath);
    }
    return ''; 
  };

  useEffect(() => {
    if (selectedPhoto) {
      setEditingTitle(selectedPhoto.title);
    }
  }, [selectedPhoto]);
  const viewDetail = (photo) => {
    setSelectedPhoto(photo);
  };
  const closeDetail = () => {
    setSelectedPhoto(null);
  };
  const handleDelete = async (photo) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa nhật ký ảnh "${photo.title}"?`)) {
      await deletePhoto(photo);
      setSelectedPhoto(null); // Quay lại gallery sau khi xóa
    }
  };
  const handleShare = async (photo) => {
    try {
        await Share.share({
            title: 'Chia sẻ Nhật Ký Ảnh',
            text: `Nhật ký của tôi: ${photo.title}`,
            url: photo.filepath, // Sử dụng filepath để chia sẻ file trực tiếp
            dialogTitle: 'Chia sẻ ảnh với',
        });
    } catch (e) {
        console.error('Lỗi khi chia sẻ ảnh:', e);
        alert('Tính năng chia sẻ chỉ hoạt động trên thiết bị di động.');
    }
  };
  const handleEditTitle = async () => {
    if (!selectedPhoto || !editingTitle.trim()) {
      alert('Tiêu đề không được để trống!');
      return;
    }
    if (editingTitle.trim() === selectedPhoto.title) {
        alert('Tiêu đề không thay đổi.');
        return;
    }
    await editTitle(selectedPhoto.id, editingTitle.trim());
    setSelectedPhoto(prev => ({
        ...prev,
        title: editingTitle.trim()
    }));
    alert('Đã cập nhật tiêu đề thành công!');
  };

  if (selectedPhoto) {
    return (
      <div className="photo-detail">
        <button onClick={closeDetail}>← Quay lại Gallery</button>
        <h2>{selectedPhoto.title}</h2>
        <div style={{ margin: '15px 0', border: '1px solid #ddd', padding: '10px' }}>
            <p style={{ margin: '0 0 5px 0', fontWeight: 'bold' }}>Chỉnh sửa Tiêu đề:</p>
            <input
                type="text"
                value={editingTitle}
                onChange={(e) => setEditingTitle(e.target.value)}
                placeholder="Nhập tiêu đề mới"
                style={{ width: 'calc(100% - 70px)', padding: '5px' }}
            />
            <button 
                onClick={handleEditTitle}
                style={{ backgroundColor: 'green', color: 'white', padding: '5px 10px', marginLeft: '5px' }}
            >
                Sửa
            </button>
        </div>
        <img src={getPhotoUrl(selectedPhoto)} alt={selectedPhoto.title} style={{ width: '100%' }} />
        <div style={{ margin: '10px 0' }}>
            <button 
                onClick={() => handleDelete(selectedPhoto)} 
                style={{ backgroundColor: 'red', color: 'white', marginRight: '10px' }}
            >
                🗑️ Xóa Ảnh
            </button>
            <button 
                onClick={() => handleShare(selectedPhoto)} 
                style={{ backgroundColor: 'blue', color: 'white', marginRight: '10px' }}
            >
                ↗️ Chia sẻ
            </button>
        </div>
      </div>
    );
  }
  return (
    <div className="photo-gallery">
      <h2>Gallery Ảnh của bạn</h2>
      <div className="gallery-grid" style={{ display: 'flex', flexWrap: 'wrap' }}>
        {photos.map((photo) => (
          <div key={photo.id} onClick={() => viewDetail(photo)} style={{ margin: '10px', border: '1px solid #ccc' }}>
            <img 
                src={getPhotoUrl(photo)} 
                alt={photo.title} 
                style={{ width: '150px', height: '150px', objectFit: 'cover' }} 
            />
            <p style={{ padding: '5px', margin: 0, fontSize: '0.9em' }}>{photo.title}</p>
          </div>
        ))}
        {photos.length === 0 && <p>Chưa có ảnh nào. Hãy thêm ảnh mới!</p>}
      </div>
    </div>
  );
}