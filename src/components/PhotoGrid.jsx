import { usePhotoStore } from '../hooks/usePhotoStore';
import styles from './PhotoGrid.module.css';
import { X } from 'lucide-react';

export function PhotoGrid() {
    const { photos, openViewer, removePhoto } = usePhotoStore();

    if (photos.length === 0) {
        return null;
    }

    return (
        <div className={styles.grid}>
            {photos.map((photo, index) => (
                <div key={photo.id} className={styles.item}>
                    <div className={styles.imageWrapper} onClick={() => openViewer(index)}>
                        <img src={photo.url} alt={photo.name} className={styles.image} loading="lazy" />
                        <div className={styles.overlay}>
                            <span className={styles.viewText}>Click to View</span>
                        </div>
                    </div>
                    <button
                        className={styles.deleteButton}
                        onClick={(e) => {
                            e.stopPropagation();
                            removePhoto(photo.id);
                        }}
                        title="Remove photo"
                    >
                        <X size={16} />
                    </button>
                </div>
            ))}
        </div>
    );
}
