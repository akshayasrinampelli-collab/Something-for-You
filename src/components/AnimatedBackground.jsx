import FloatingElements from './FloatingElements'
export default function AnimatedBackground({ children }) {
  return <div className="relative min-h-screen overflow-x-hidden"><FloatingElements /><div className="relative z-10">{children}</div></div>
}
