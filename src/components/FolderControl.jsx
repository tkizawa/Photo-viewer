import { usePhotoStore } from '../hooks/usePhotoStore';
import styles from './FolderControl.module.css';
import { FolderOpen, History, Trash2 } from 'lucide-react';
import { useState } from 'react';

export function FolderControl() {
    const { loadFolder, history, loadFromHistory, clearHistory } = usePhotoStore();
    const [showHistory, setShowHistory] = useState(false);

    return (
        <div className={styles.container}>
            <button className={styles.button} onClick={loadFolder}>
                <FolderOpen size={18} />
                <span>Open Folder</span>
            </button>

            {history.length > 0 && (
                <div className={styles.historyWrapper}>
                    <button
                        className={`${styles.button} ${styles.historyButton}`}
                        onClick={() => setShowHistory(!showHistory)}
                    >
                        <History size={18} />
                        <span>Recent</span>
                    </button>

                    {showHistory && (
                        <div className={styles.dropdown}>
                            <div className={styles.dropdownHeader}>
                                <span>History</span>
                                <button className={styles.clearButton} onClick={clearHistory} title="Clear history">
                                    <Trash2 size={14} />
                                </button>
                            </div>
                            <ul className={styles.list}>
                                {history.map((handle, index) => (
                                    <li key={index}>
                                        <button
                                            className={styles.historyItem}
                                            onClick={() => {
                                                loadFromHistory(handle);
                                                setShowHistory(false);
                                            }}
                                        >
                                            {handle.name}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
