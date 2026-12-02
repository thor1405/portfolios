"use client";
import { Component, type ReactNode } from "react";

/** Catches WebGL / Three.js runtime errors and shows a static fallback instead. */
export class CanvasBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("[3D] scene disabled after an error:", err);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
