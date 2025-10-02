import './App.css';
import { AddPhoto } from './components/AddPhoto';
import { PhotoGallery } from './components/PhotoGallery';

function App() {
  return (
    <div className="container">
      <h1>📷 Nhật Ký Ảnh Mini</h1>
      <AddPhoto />
      <hr />
      <PhotoGallery />
    </div>
  );
}

export default App;