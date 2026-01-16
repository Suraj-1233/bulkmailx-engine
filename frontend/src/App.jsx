import { useState, useEffect, useRef } from 'react'
import './App.css'

function App() {
  const [file, setFile] = useState(null);
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [queueCount, setQueueCount] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState('');
  const fileInputRef = useRef(null);

  // Poll queue status
  useEffect(() => {
    const fetchQueue = async () => {
      try {
        const res = await fetch('/api/queue');
        const data = await res.json();
        setQueueCount(data.queue || 0);
      } catch (err) {
        console.error("Queue poll failed", err);
      }
    };

    fetchQueue();
    const interval = setInterval(fetchQueue, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.currentTarget.classList.add('drag-active');
  };

  const handleDragLeave = (e) => {
    e.currentTarget.classList.remove('drag-active');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-active');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!file || !subject || !content) {
      setStatus('⚠️ Please fill all fields and upload a CSV.');
      return;
    }

    setUploading(true);
    setStatus('⏳ Uploading and processing...');

    const formData = new FormData();
    formData.append('csv', file);
    formData.append('subject', subject);
    formData.append('content', content);

    try {
      const res = await fetch('/api/campaigns', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        setStatus(`✅ Success! ${data.total} emails queued.`);
        setFile(null);
        setSubject('');
        setContent('');
      } else {
        setStatus(`❌ Error: ${data.error}`);
      }
    } catch (err) {
      setStatus('❌ Network Error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container">
      <div className="glass-card">
        <h1>BulkMailX</h1>
        <p className="subtitle">High-Performance Email Engine</p>

        <div className="form-group">
          <label>Campaign Subject</label>
          <input
            type="text"
            placeholder="e.g. November Newsletter"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Email Content (HTML supported)</label>
          <textarea
            rows="5"
            placeholder="Write your email content here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          ></textarea>
        </div>

        <div className="form-group">
          <label>Recipient List (CSV)</label>
          <div
            className="file-upload"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              hidden
              accept=".csv"
              onChange={handleFileChange}
            />
            {file ? (
              <div style={{ color: 'var(--success)', fontWeight: 600 }}>
                📄 {file.name}
              </div>
            ) : (
              <div style={{ color: 'var(--text-muted)' }}>
                📂 Drag & Drop CSV here or Click to Browse
              </div>
            )}
          </div>
        </div>

        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={uploading}
        >
          {uploading ? 'Processing...' : '🚀 Launch Campaign'}
        </button>

        {status && (
          <div style={{ marginTop: '20px', textAlign: 'center', fontWeight: '500' }}>
            {status}
          </div>
        )}

        <div className="status-panel">
          <span className="status-label">Active Queue</span>
          <span className="status-value">{queueCount.toLocaleString()}</span>
        </div>
      </div>
    </div>
  )
}

export default App
