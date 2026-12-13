import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#080C18] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#0F1523] border border-slate-800 rounded-2xl p-8">
            <h1 className="font-display text-xl font-bold text-white">Something went wrong</h1>
            <p className="mt-2 text-sm text-slate-300">
              NeuralBro LMS encountered a runtime error while syncing data.
            </p>
            <pre className="mt-4 p-3 rounded-xl bg-[#0A0F1C] border border-slate-800 text-xs text-slate-300 overflow-auto max-h-40">
              {this.state.message}
            </pre>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-4 py-2 bg-[#F97316] text-white text-sm font-semibold rounded-xl hover:bg-[#EA580C] transition-colors"
            >
              Reload Workspace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
