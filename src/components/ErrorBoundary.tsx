<<<<<<< HEAD
import React from 'react';
import { AlertTriangle, RefreshCw, Database } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  viewName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ViewErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
    this.handleReset = this.handleReset.bind(this);
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error caught by ViewErrorBoundary:', error, errorInfo);
  }

  private handleReset() {
    this.setState({ hasError: false, error: null });
  }

  public render() {
    if (this.state.hasError) {
      const isSupabaseError =
        this.state.error?.message?.toLowerCase().includes('supabase') ||
        this.state.error?.message?.toLowerCase().includes('fetch') ||
        this.state.error?.message?.toLowerCase().includes('network') ||
        this.state.error?.message?.toLowerCase().includes('failed to fetch');

      return (
        <div className="p-8 my-4 bg-neutral-950 border border-neutral-850 rounded-2xl text-center space-y-4 shadow-2xl max-w-xl mx-auto relative overflow-hidden">
          {/* Subtle monochrome background grid pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-black border border-neutral-800 flex items-center justify-center mx-auto text-white shadow-xl">
              {isSupabaseError ? (
                <Database className="w-6 h-6 text-white stroke-[2]" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-white stroke-[2]" />
              )}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm font-bold font-display uppercase tracking-widest text-white">
                {this.props.viewName ? `${this.props.viewName} View Error` : 'Section Render Error'}
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed max-w-md mx-auto">
                {isSupabaseError
                  ? 'A network or database sync issue occurred while reaching Supabase services. Local app data remains safe.'
                  : 'An error occurred while loading this view section. You can retry rendering or reload the app.'}
              </p>

              {this.state.error && (
                <div className="mt-3 p-3 bg-neutral-900 border border-neutral-800 rounded-xl text-left max-w-md mx-auto">
                  <p className="text-[11px] font-mono text-neutral-400 break-words line-clamp-3">
                    {this.state.error.message || 'Unknown runtime exception.'}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
              <button
                onClick={this.handleReset}
                className="inline-flex items-center gap-2 bg-white text-black text-xs font-bold font-display px-4 py-2.5 rounded-xl hover:bg-neutral-200 transition-all shadow-md cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Retry View</span>
              </button>
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-850 text-xs font-bold font-display px-4 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                <span>Reload Application</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
=======
import React from 'react';
import { AlertTriangle, RefreshCw, Database } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  viewName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ViewErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
    this.handleReset = this.handleReset.bind(this);
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error caught by ViewErrorBoundary:', error, errorInfo);
  }

  private handleReset() {
    this.setState({ hasError: false, error: null });
  }

  public render() {
    if (this.state.hasError) {
      const isSupabaseError =
        this.state.error?.message?.toLowerCase().includes('supabase') ||
        this.state.error?.message?.toLowerCase().includes('fetch') ||
        this.state.error?.message?.toLowerCase().includes('network') ||
        this.state.error?.message?.toLowerCase().includes('failed to fetch');

      return (
        <div className="p-8 my-4 bg-neutral-950 border border-neutral-850 rounded-2xl text-center space-y-4 shadow-2xl max-w-xl mx-auto relative overflow-hidden">
          {/* Subtle monochrome background grid pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-black border border-neutral-800 flex items-center justify-center mx-auto text-white shadow-xl">
              {isSupabaseError ? (
                <Database className="w-6 h-6 text-white stroke-[2]" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-white stroke-[2]" />
              )}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm font-bold font-display uppercase tracking-widest text-white">
                {this.props.viewName ? `${this.props.viewName} View Error` : 'Section Render Error'}
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed max-w-md mx-auto">
                {isSupabaseError
                  ? 'A network or database sync issue occurred while reaching Supabase services. Local app data remains safe.'
                  : 'An error occurred while loading this view section. You can retry rendering or reload the app.'}
              </p>

              {this.state.error && (
                <div className="mt-3 p-3 bg-neutral-900 border border-neutral-800 rounded-xl text-left max-w-md mx-auto">
                  <p className="text-[11px] font-mono text-neutral-400 break-words line-clamp-3">
                    {this.state.error.message || 'Unknown runtime exception.'}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
              <button
                onClick={this.handleReset}
                className="inline-flex items-center gap-2 bg-white text-black text-xs font-bold font-display px-4 py-2.5 rounded-xl hover:bg-neutral-200 transition-all shadow-md cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Retry View</span>
              </button>
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-850 text-xs font-bold font-display px-4 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                <span>Reload Application</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
>>>>>>> 969b0ff3e91c0a348b4fc328fd460f8a640615e1
