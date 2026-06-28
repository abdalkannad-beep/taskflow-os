import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { hasError: boolean; message: string };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unknown error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[TaskFlow OS protected crash]', error, info.componentStack);
  }

  reset = () => this.setState({ hasError: false, message: '' });

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <section className="page safe-crash-page">
        <div className="card safe-crash-card">
          <p className="eyebrow">Safe Mode</p>
          <h1>تم منع انهيار الموقع</h1>
          <p className="muted">حدث خطأ في هذا الفرع فقط، وتم إيقافه بدل أن تنهار الواجهة كاملة.</p>
          <code>{this.state.message}</code>
          <div className="actions">
            <button className="primary-btn" onClick={this.reset}>إعادة المحاولة</button>
            <button className="btn" onClick={() => window.location.reload()}>تحديث الصفحة</button>
          </div>
        </div>
      </section>
    );
  }
}
