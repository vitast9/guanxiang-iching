import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '32px', fontFamily: 'sans-serif', color: '#1C1B18', backgroundColor: '#F6F4EE', minHeight: '100vh' }}>
          <h1 style={{ fontSize: '20px', fontWeight: 600 }}>页面加载遇到异常</h1>
          <p style={{ marginTop: '8px', fontSize: '14px', opacity: 0.75 }}>{this.state.message}</p>
          <button
            type="button"
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
            style={{ marginTop: '16px', padding: '8px 16px', backgroundColor: '#B83B2A', color: '#F6F4EE', border: 'none', borderRadius: '6px', cursor: 'pointer' }}
          >
            重置并刷新
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
