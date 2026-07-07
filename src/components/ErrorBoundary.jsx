import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] caught:', error, info);
    this.setState({ info });
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{
          maxWidth: 700,
          margin: '40px auto',
          padding: 24,
          background: '#fee',
          border: '2px solid #c33',
          borderRadius: 12,
          color: '#800',
          fontFamily: 'monospace',
          fontSize: 13,
        }}>
          <h2 style={{ marginTop: 0, color: '#a00' }}>⚠️ Render Error</h2>
          <p style={{ fontWeight: 'bold' }}>{String(this.state.error?.message || this.state.error)}</p>
          <details style={{ marginTop: 16 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>Stack trace</summary>
            <pre style={{ whiteSpace: 'pre-wrap', fontSize: 11, marginTop: 8 }}>
              {String(this.state.error?.stack || '')}
            </pre>
          </details>
          {this.state.info?.componentStack && (
            <details style={{ marginTop: 8 }}>
              <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>Component tree</summary>
              <pre style={{ whiteSpace: 'pre-wrap', fontSize: 11, marginTop: 8 }}>
                {this.state.info.componentStack}
              </pre>
            </details>
          )}
          <button
            onClick={() => this.setState({ error: null, info: null })}
            style={{
              marginTop: 16, padding: '8px 16px', background: '#a00',
              color: 'white', border: 0, borderRadius: 6, cursor: 'pointer',
            }}
          >
            Reset
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
