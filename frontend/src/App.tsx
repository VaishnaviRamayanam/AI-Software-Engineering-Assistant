import { useEffect, useState } from "react"

type Project = {
  id: number
  user_id: number
  project_name: string
  description: string | null
  status: string
}

function App() {
  const [isSignup, setIsSignup] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("access_token")
  )

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const [isLoadingProjects, setIsLoadingProjects] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [showCreateProject, setShowCreateProject] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [showEditProject, setShowEditProject] = useState(false)
const [editProjectName, setEditProjectName] = useState("")
const [editProjectDescription, setEditProjectDescription] = useState("")
const [editProjectStatus, setEditProjectStatus] = useState("")
  const [projectName, setProjectName] = useState("")
  const [projectDescription, setProjectDescription] = useState("")

  useEffect(() => {
  if (isLoggedIn) {
    loadProjects()
  }
}, [isLoggedIn])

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

      setIsLoggedIn(true)

      setEmail("")
      setPassword("")

await loadProjects()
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

  const loadProjects = async () => {
  const token = localStorage.getItem("access_token")

  if (!token) {
    return
  }

  setIsLoadingProjects(true)

  try {
    const response = await fetch(
      "http://127.0.0.1:8000/projects/",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const data = await response.json()

    if (!response.ok) {
      alert(data.detail || "Could not load projects")
      return
    }

    setProjects(data)
  } catch (error) {
    console.error(error)
    alert("Could not connect to backend")
  } finally {
    setIsLoadingProjects(false)
  }
}

useEffect(() => {
  if (isLoggedIn) {
    loadProjects()
  }
}, [isLoggedIn])

  const handleCreateProject = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    const token = localStorage.getItem("access_token")

    if (!token) {
      alert("Please login first")
      return
    }

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/projects/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            project_name: projectName,
            description: projectDescription,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.detail || "Could not create project")
        return
      }

      setProjects((previousProjects) => [
        ...previousProjects,
        data,
      ])

      setProjectName("")
      setProjectDescription("")
      setShowCreateProject(false)

      alert("Project created successfully!")
    } catch (error) {
      console.error(error)
      alert("Could not connect to backend")
    }
  }
  const handleUpdateProject = async (
  e: React.FormEvent<HTMLFormElement>
) => {
  e.preventDefault()

  if (!selectedProject) {
    return
  }

  const token = localStorage.getItem("access_token")

  if (!token) {
    alert("Please login first")
    return
  }

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/projects/${selectedProject.id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          project_name: editProjectName,
          description: editProjectDescription,
          status: editProjectStatus,
        }),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      alert(data.detail || "Could not update project")
      return
    }

    setSelectedProject(data)

    setProjects((previousProjects) =>
      previousProjects.map((project) =>
        project.id === data.id ? data : project
      )
    )

    setShowEditProject(false)

    alert("Project updated successfully!")
  } catch (error) {
    console.error(error)
    alert("Could not connect to backend")
  }
}
const handleDeleteProject = async () => {
  if (!selectedProject) {
    return
  }

  const confirmed = window.confirm(
    `Are you sure you want to delete "${selectedProject.project_name}"?`
  )

  if (!confirmed) {
    return
  }

  const token = localStorage.getItem("access_token")

  if (!token) {
    alert("Please login first")
    return
  }

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/projects/${selectedProject.id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    const data = await response.json()

    if (!response.ok) {
      alert(data.detail || "Could not delete project")
      return
    }

    setProjects((previousProjects) =>
      previousProjects.filter(
        (project) => project.id !== selectedProject.id
      )
    )

    setSelectedProject(null)

    alert(data.message || "Project deleted successfully!")
  } catch (error) {
    console.error(error)
    alert("Could not connect to backend")
  }
}
  const handleLogout = () => {
    localStorage.removeItem("access_token")
    setIsLoggedIn(false)
    setProjects([])
  }

  if (isLoggedIn) {
    if (selectedProject) {
  return (
    <div className="min-h-screen bg-gray-100">

      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

          <h1 className="text-xl font-bold text-gray-900">
            AI Software Engineering Assistant
          </h1>

          <button
            onClick={() => setSelectedProject(null)}
            className="text-blue-600 font-semibold hover:underline"
          >
            ← Back to Dashboard
          </button>

        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">

        <div className="bg-white rounded-xl shadow-sm p-8">

          <div className="flex justify-between items-start">

  <div>
    <h2 className="text-3xl font-bold text-gray-900">
      {selectedProject.project_name}
    </h2>

    <p className="text-gray-500 mt-2">
      {selectedProject.description ||
        "No description provided."}
    </p>
  </div>

  <div className="flex items-center gap-3">

    <span className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full">
      {selectedProject.status}
    </span>

    <button
      onClick={() => {
        setEditProjectName(selectedProject.project_name)
        setEditProjectDescription(
          selectedProject.description || ""
        )
        setEditProjectStatus(selectedProject.status)
        setShowEditProject(true)
      }}
      className="px-4 py-2 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50"
    >
      Edit Project
    </button>
    <button
  onClick={handleDeleteProject}
  className="px-4 py-2 border border-red-300 rounded-lg font-semibold text-red-600 hover:bg-red-50"
>
  Delete Project
</button>

  </div>

</div>
{showEditProject && (
  <div className="border border-gray-200 rounded-xl p-6 mt-6">

    <h3 className="text-xl font-bold text-gray-900 mb-5">
      Edit Project
    </h3>

    <form
      onSubmit={handleUpdateProject}
      className="space-y-4"
    >

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Project Name
        </label>

        <input
          type="text"
          value={editProjectName}
          onChange={(e) =>
            setEditProjectName(e.target.value)
          }
          required
          className="w-full px-4 py-3 border border-gray-300 rounded-lg"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>

        <textarea
          value={editProjectDescription}
          onChange={(e) =>
            setEditProjectDescription(e.target.value)
          }
          rows={4}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Status
        </label>

        <select
          value={editProjectStatus}
          onChange={(e) =>
            setEditProjectStatus(e.target.value)
          }
          className="w-full px-4 py-3 border border-gray-300 rounded-lg"
        >
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="flex gap-3">

        <button
          type="submit"
          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700"
        >
          Save Changes
        </button>

        <button
          type="button"
          onClick={() => setShowEditProject(false)}
          className="px-5 py-2.5 rounded-lg border border-gray-300 font-semibold text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>

      </div>

    </form>

  </div>
)}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">

            <div className="border rounded-xl p-5">
              <h3 className="font-bold text-gray-900">
                AI Assistant
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Generate software engineering artifacts with AI.
              </p>
            </div>

            <div className="border rounded-xl p-5">
              <h3 className="font-bold text-gray-900">
                Documents
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Manage project documentation.
              </p>
            </div>

            <div className="border rounded-xl p-5">
              <h3 className="font-bold text-gray-900">
                Agile Planning
              </h3>
              <p className="text-sm text-gray-500 mt-2">
                Manage user stories, backlog and sprints.
              </p>
            </div>

          </div>

        </div>

      </main>

    </div>
  )
}
    return (
      <div className="min-h-screen bg-gray-100">

        <header className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">

            <h1 className="text-xl font-bold text-gray-900">
              AI Software Engineering Assistant
            </h1>

            <button
              onClick={handleLogout}
              className="text-sm text-red-600 font-semibold hover:underline"
            >
              Logout
            </button>

          </div>
        </header>

        <main className="max-w-7xl mx-auto px-6 py-10">

          <div className="flex justify-between items-center mb-8">

            <div>
              <h2 className="text-3xl font-bold text-gray-900">
                Dashboard
              </h2>

              <p className="text-gray-500 mt-1">
                Manage your software projects
              </p>
            </div>

            <button
              onClick={() => setShowCreateProject(true)}
              className="bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-700"
            >
              + Create Project
            </button>

          </div>

          {showCreateProject && (
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8">

              <h3 className="text-xl font-bold text-gray-900 mb-5">
                Create New Project
              </h3>

              <form
                onSubmit={handleCreateProject}
                className="space-y-4"
              >

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Project Name
                  </label>

                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) =>
                      setProjectName(e.target.value)
                    }
                    placeholder="e.g. Cab Booking App"
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>

                  <textarea
                    value={projectDescription}
                    onChange={(e) =>
                      setProjectDescription(e.target.value)
                    }
                    placeholder="Describe your project..."
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                  />
                </div>

                <div className="flex gap-3">

                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700"
                  >
                    Create Project
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCreateProject(false)}
                    className="px-5 py-2.5 rounded-lg border border-gray-300 font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                </div>

              </form>

            </div>
          )}

          <div className="bg-white rounded-xl shadow-sm p-6">

            <div className="flex justify-between items-center mb-5">

              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  My Projects
                </h3>

                <p className="text-sm text-gray-500 mt-1">
                  Your software engineering projects
                </p>
              </div>

              <button
                onClick={loadProjects}
                className="text-blue-600 font-semibold hover:underline"
              >
                Refresh
              </button>

            </div>

            {isLoadingProjects ? (
  <div className="text-center py-12">
    <p className="text-gray-500">
      Loading your projects...
    </p>
  </div>
) : projects.length === 0 ? (
  <div className="text-center py-12">
    <p className="text-gray-500 mb-4">
      You don't have any projects yet.
    </p>

    <button
      onClick={() => setShowCreateProject(true)}
      className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700"
    >
      + Create Your First Project
    </button>
  </div>
) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="border border-gray-200 rounded-xl p-5 hover:shadow-md transition"
                  >

                    <div className="flex justify-between items-start gap-3">

                      <h4 className="font-bold text-lg text-gray-900">
                        {project.project_name}
                      </h4>

                      <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full">
                        {project.status}
                      </span>

                    </div>

                    <p className="text-gray-500 text-sm mt-3">
                      {project.description ||
                        "No description provided."}
                    </p>

                    <button
                      onClick={() => setSelectedProject(project)}
                      className="mt-5 text-blue-600 font-semibold text-sm hover:underline"
                    >
                      Open Project →
                    </button>

                  </div>
                ))}

              </div>
            )}

          </div>

        </main>

      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">

      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

        <h1 className="text-3xl font-bold text-center text-gray-900">
          AI Software Engineering Assistant
        </h1>

        <p className="text-center text-gray-500 mt-2 mb-8">
          {isSignup
            ? "Create your account"
            : "Sign in to continue"}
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