import { useCallback, useState } from 'react';
import { Upload, ImagePlus } from 'lucide-react';
import { usePhotoStore } from '../hooks/usePhotoStore';
import styles from './DropZone.module.css';

export function DropZone() {
    const { addPhotos } = usePhotoStore();
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback(
        (e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                // Filter for images
                const imageFiles = Array.from(e.dataTransfer.files).filter(file =>
                    file.type.startsWith('image/')
                );
                if (imageFiles.length > 0) {
                    addPhotos(imageFiles);
                }
            }
        },
        [addPhotos]
    );

    const handleFileSelect = useCallback(
        (e) => {
            if (e.target.files && e.target.files.length > 0) {
                addPhotos(e.target.files);
            }
        },
        [addPhotos]
    );

    return (
        <div
            className={`${styles.dropZone} ${isDragging ? styles.dragging : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            <input
                type="file"
                id="fileInput"
                multiple
                accept="image/*"
                className={styles.fileInput}
                onChange={handleFileSelect}
            />
            <label htmlFor="fileInput" className={styles.label}>
                <div className={styles.iconWrapper}>
                    {isDragging ? <ImagePlus size={48} /> : <Upload size={48} />}
                </div>
                <p className={styles.text}>
                    {isDragging ? 'ここにドロップして追加' : 'ドラッグ＆ドロップ または クリックして写真を追加'}
                </p>
                <p className={styles.subText}>JPG, PNG, WebP 対応</p>
            </label>
        </div>
    );
}
