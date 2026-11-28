import AnimatedBackground from '../components/AnimatedBackground'
import LoginCard from '../components/LoginCard'

export default function LoginPage({ onSuccess }) {
  return (
    <AnimatedBackground>
      <main className="min-h-screen grid place-items-center p-3 sm:p-6 w-full overflow-x-hidden">
        <LoginCard onSuccess={onSuccess} />
      </main>
    </AnimatedBackground>
  )
}

