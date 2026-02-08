import { useEffect, useCallback } from 'react';
import { usePhotoStore } from '../hooks/usePhotoStore';
import styles from './ImageViewer.module.css';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export function ImageViewer() {
    const { photos, currentIndex, closeViewer, navigateNext, navigatePrev } =
        usePhotoStore();

    const handleKeyDown = useCallback(
        (e) => {
            if (e.key === 'Escape') closeViewer();
            if (e.key === 'ArrowRight') navigateNext();
            if (e.key === 'ArrowLeft') navigatePrev();
        },
        [closeViewer, navigateNext, navigatePrev]
    );

    useEffect(() => {
        if (currentIndex !== null) {
            document.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden'; // Prevent scrolling
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [currentIndex, handleKeyDown]);

    if (currentIndex === null || !photos[currentIndex]) return null;

    const currentPhoto = photos[currentIndex];
    const hasPrev = currentIndex > 0;
    const hasNext = currentIndex < photos.length - 1;

    return (
        <div className={styles.overlay} onClick={closeViewer}>
            <button className={styles.closeButton} onClick={closeViewer}>
                <X size={32} />
            </button>

            <div className={styles.content} onClick={(e) => e.stopPropagation()}>
                {hasPrev && (
                    <button className={`${styles.navButton} ${styles.prev}`} onClick={navigatePrev}>
                        <ChevronLeft size={48} />
                    </button>
                )}

                <img
                    src={currentPhoto.url}
                    alt={currentPhoto.name}
                    className={styles.image}
                />

                {hasNext && (
                    <button className={`${styles.navButton} ${styles.next}`} onClick={navigateNext}>
                        <ChevronRight size={48} />
                    </button>
                )}
            </div>

            <div className={styles.footer}>
                <p>{currentIndex + 1} / {photos.length}</p>
                <p className={styles.filename}>{currentPhoto.name}</p>
            </div>
        </div>
    );
}
