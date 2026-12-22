import { Component, type ReactNode } from 'react'

// If the 3D scene ever fails (for example WebGL is blocked), the rest of the site keeps working.
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error: unknown) { console.error('3D scene failed:', error); window.dispatchEvent(new Event('scene-ready')) }
  render() { return this.state.failed ? null : this.props.children }
}
