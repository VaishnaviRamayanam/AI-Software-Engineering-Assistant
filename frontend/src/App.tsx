import { useState } from "react"

function App() {
  const [isSignup, setIsSignup] = useState(false)

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          username: email,
          password: password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        alert(data.detail || "Login failed")
        return
      }

      localStorage.setItem("access_token", data.access_token)

      alert("Login successful!")
    } catch (error) {
      console.error(error)
      alert("Could not connect to backend")
    }
  }

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name,
            email: email,
            password: password,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.detail || "Signup failed")
        return
      }

      alert("Signup successful!")

      setIsSignup(false)
      setName("")
      setEmail("")
      setPassword("")
    } catch (error) {
      console.error(error)
      alert("Could not connect to backend")
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

        <h1 className="text-3xl font-bold text-center text-gray-900">
          AI Software Engineering Assistant
        </h1>

        <p className="text-center text-gray-500 mt-2 mb-8">
          {isSignup ? "Create your account" : "Sign in to continue"}
        </p>

        <form
          onSubmit={isSignup ? handleSignup : handleLogin}
          className="space-y-5"
        >

          {isSignup && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
          >
            {isSignup ? "Create Account" : "Login"}
          </button>

        </form>

        <div className="text-center mt-6">
          <span className="text-gray-500 text-sm">
            {isSignup
              ? "Already have an account?"
              : "Don't have an account?"}
          </span>

          <button
            type="button"
            onClick={() => setIsSignup(!isSignup)}
            className="ml-2 text-blue-600 font-semibold hover:underline"
          >
            {isSignup ? "Login" : "Sign up"}
          </button>
        </div>

      </div>
    </div>
  )
}

export default App