import { PhotoProvider } from './hooks/usePhotoStore';
import { DropZone } from './components/DropZone';
import { PhotoGrid } from './components/PhotoGrid';
import { ImageViewer } from './components/ImageViewer';
import { FolderControl } from './components/FolderControl';

function App() {
  return (
    <PhotoProvider>
      <div className="container">
        <header style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          paddingBottom: '1rem',
          borderBottom: '1px solid #333'
        }}>
          <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Photo Viewer</h1>
          <FolderControl />
        </header>
        <main>
          <DropZone />
          <PhotoGrid />
        </main>
        <ImageViewer />
      </div>
    </PhotoProvider>
  );
}

export default App;
