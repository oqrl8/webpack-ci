import React from 'react';

export class SafeSuspense extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  /**
   * @function getDerivedStateFromError
   * @description Lifecycle hook that intercepts runtime rendering faults across underlying children nodes.
   */
  static getDerivedStateFromError(error) {
    // Check if the runtime exception is a direct network chunk failure
    if (error.name === 'ChunkLoadError') {
      return { hasError: true };
    }
    return { hasError: false };
  }

  /**
   * @function componentDidCatch
   * @description Handles side effects when a compilation breakdown or resource mismatch is caught.
   */
  componentDidCatch(error, errorInfo) {
    // linking to <webpack> (Intercepts run-time chunk mismatches when the asset manifest has rotated after a deploy)
    if (error.name === 'ChunkLoadError') {
      console.warn("Mismatched bundle hash caught on staging. Forcing window update layer...");
      // Hard refresh bypassing local browser cache layers to pull down the newly compiled asset map
      window.location.reload(true);
    }
  }

  render() {
    if (this.state.hasError) {
      return <div className="error-fallback">Refreshing application assets...</div>;
    }

    return this.props.children;
  }
}