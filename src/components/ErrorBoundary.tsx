import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('MV3000 ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let displayMsg = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) {
          displayMsg = `Data service notice: ${parsed.error}`;
        }
      } catch {
        // Keep plain error message
      }

      return (
        <div className="min-h-screen bg-[#08080A] text-[#F8F9FA] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#121316] border border-white/10 rounded-xl p-8 space-y-5">
            <p className="text-xs font-mono text-[#D2FF00] tracking-wider">MV3000 Recovery</p>
            <h1 className="text-3xl font-display font-bold tracking-tight">
              Something interrupted the experience
            </h1>
            <p className="text-sm text-[#9CA3AF] leading-relaxed break-words">{displayMsg}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="px-5 py-2.5 text-sm font-semibold bg-[#D2FF00] text-[#08080A] rounded-lg hover:bg-[#dcff33] transition-colors cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
