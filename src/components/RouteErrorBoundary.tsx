import { Component, type ErrorInfo, type ReactNode } from 'react';

interface RouteErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
}

interface RouteErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class RouteErrorBoundary extends Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  state: RouteErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): RouteErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Đã xảy ra lỗi khi hiển thị trang này.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('RouteErrorBoundary caught error:', error, info);
  }

  componentDidUpdate(prevProps: RouteErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6 text-center text-parchment">
          <p className="text-xs uppercase tracking-[0.2em] text-amber-400">
            Lỗi hiển thị
          </p>
          <h1 className="mt-3 font-serif text-2xl font-semibold">
            Không thể mở nội dung này
          </h1>
          <p className="mt-2 max-w-md text-sm text-parchment/70">
            {this.state.message}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href="/cases"
              className="rounded border border-hairline bg-surface px-4 py-2 text-sm hover:bg-surface-elevated"
            >
              Về danh sách hồ sơ
            </a>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-500"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
