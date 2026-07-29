'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary Captured Error]:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 my-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-2xl text-center space-y-3 animate-in fade-in duration-200">
          <div className="w-12 h-12 mx-auto rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300 flex items-center justify-center">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h3 className="font-bold text-sm text-rose-900 dark:text-rose-200">
              {this.props.fallbackTitle || 'Ops, ocorreu um erro neste módulo!'}
            </h3>
            <p className="text-xs text-rose-700 dark:text-rose-400 mt-1 max-w-md mx-auto">
              O restante do seu workspace continua seguro. Tente recarregar este componente.
            </p>
          </div>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              onClick={this.handleReset}
              className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <RotateCcw size={14} /> Tentar Novamente
            </button>
            <a
              href="/"
              className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-zinc-800 border border-rose-200 dark:border-zinc-700 font-bold text-xs flex items-center gap-1.5 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 transition-colors"
            >
              <Home size={14} /> Início
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
