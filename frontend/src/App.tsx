import { useEffect, useState } from "react"

type Project = {
  id: number
  user_id: number
  project_name: string
  description: string | null
  status: string
}
type Message = {
  id: number
  conversation_id: number
  role: "user" | "assistant"
  content: string
  created_at: string
}
type Document = {
  id: number
  project_id: number
  document_type: string
  content: string
  version: number
  created_at: string
  updated_at: string
}
type UserStory = {
  id: number
  project_id: number
  title: string
  description: string | null
  acceptance_criteria: string | null
  priority: string
  story_points: number | null
  created_at: string
}
function App() {
  const [isSignup, setIsSignup] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("access_token")
  )

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [documents, setDocuments] = useState<Document[]>([])
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null)
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false)
  const [isGeneratingDocument, setIsGeneratingDocument] = useState(false)
  const [showDocuments, setShowDocuments] = useState(false)
  const [isLoadingProjects, setIsLoadingProjects] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [showCreateProject, setShowCreateProject] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [showEditProject, setShowEditProject] = useState(false)
  const [conversationId, setConversationId] = useState<number | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [messageInput, setMessageInput] = useState("")
  const [isLoadingChat, setIsLoadingChat] = useState(false)
  const [isSendingMessage, setIsSendingMessage] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const [editProjectName, setEditProjectName] = useState("")
  const [editProjectDescription, setEditProjectDescription] = useState("")
  const [editProjectStatus, setEditProjectStatus] = useState("")
  const [projectName, setProjectName] = useState("")
  const [projectDescription, setProjectDescription] = useState("")

  const [userStories, setUserStories] = useState<UserStory[]>([])
  const [selectedUserStory, setSelectedUserStory] = useState<UserStory | null>(null)
  const [isLoadingUserStories, setIsLoadingUserStories] = useState(false)
  const [isGeneratingUserStories, setIsGeneratingUserStories] = useState(false)
  const [showUserStories, setShowUserStories] = useState(false)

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

  const handleOpenDocuments = async () => {
    if (!selectedProject) {
      return
    }

    const token = localStorage.getItem("access_token")

    if (!token) {
      alert("Please login first")
      return
    }

    setShowDocuments(true)
    setShowChat(false)
    setShowUserStories(false)
    setSelectedDocument(null)
    setSelectedUserStory(null)
    setIsLoadingDocuments(true)

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/projects/${selectedProject.id}/documents`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.detail || "Could not load documents")
        return
      }

      setDocuments(data)
    } catch (error) {
      console.error(error)
      alert("Could not connect to backend")
    } finally {
      setIsLoadingDocuments(false)
    }
  }

  const loadDocuments = async () => {
    if (!selectedProject) {
      return
    }

    const token = localStorage.getItem("access_token")

    if (!token) {
      return
    }

    setIsLoadingDocuments(true)

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/projects/${selectedProject.id}/documents`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.detail || "Could not load documents")
        return
      }

      setDocuments(data)
    } catch (error) {
      console.error(error)
      alert("Could not connect to backend")
    } finally {
      setIsLoadingDocuments(false)
    }
  }

  const generateDocument = async (
    endpoint: string,
    documentType: string
  ) => {
    if (!selectedProject) {
      return
    }

    const token = localStorage.getItem("access_token")

    if (!token) {
      alert("Please login first")
      return
    }

    setIsGeneratingDocument(true)

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/projects/${selectedProject.id}/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.detail || `Could not generate ${documentType}`)
        return
      }

      // Refresh the document list and use the returned array
      const refreshedDocuments = await loadDocumentsAndReturn()

      // Prefer the freshly returned documents to find the matching one
      let generated: Document | null = null

      if (data && typeof data === "object" && "id" in data) {
        generated = data as Document
      } else if (refreshedDocuments && refreshedDocuments.length > 0) {
        const matches = refreshedDocuments.filter(
          (doc) => doc.document_type === documentType
        )
        if (matches.length > 0) {
          generated = matches.reduce((latest, current) =>
            current.version > latest.version ? current : latest
          )
        }
      }

      if (generated) {
        setSelectedDocument(generated)
      }

      alert(`${documentType} generated successfully!`)
    } catch (error) {
      console.error(error)
      alert("Could not connect to backend")
    } finally {
      setIsGeneratingDocument(false)
    }
  }

  const loadDocumentsAndReturn = async (): Promise<Document[] | null> => {
    if (!selectedProject) {
      return null
    }

    const token = localStorage.getItem("access_token")

    if (!token) {
      return null
    }

    setIsLoadingDocuments(true)

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/projects/${selectedProject.id}/documents`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.detail || "Could not load documents")
        return null
      }

      setDocuments(data)
      return data as Document[]
    } catch (error) {
      console.error(error)
      alert("Could not connect to backend")
      return null
    } finally {
      setIsLoadingDocuments(false)
    }
  }

  const downloadDocument = async (format: "pdf" | "word") => {
    if (!selectedProject || !selectedDocument) {
      return
    }

    const token = localStorage.getItem("access_token")

    if (!token) {
      alert("Please login first")
      return
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/projects/${selectedProject.id}/documents/${selectedDocument.id}/export/${format}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      if (!response.ok) {
        let errorMessage = "Download failed"

        try {
          const data = await response.json()
          errorMessage = data.detail || errorMessage
        } catch (error) {
          console.error(error)
        }

        alert(errorMessage)
        return
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)

      const link = document.createElement("a")
      link.href = url

      const extension = format === "pdf" ? "pdf" : "docx"

      link.download =
        `${selectedDocument.document_type}_v${selectedDocument.version}.${extension}`

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error(error)
      alert("Could not connect to backend")
    }
  }

  const loadUserStories = async () => {
    if (!selectedProject) {
      return
    }

    const token = localStorage.getItem("access_token")

    if (!token) {
      return
    }

    setIsLoadingUserStories(true)

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/user-stories/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.detail || "Could not load user stories")
        return
      }

      let allStories: UserStory[] = []

      if (Array.isArray(data)) {
        allStories = data
      } else if (data && Array.isArray(data.user_stories)) {
        allStories = data.user_stories
      } else {
        allStories = []
      }

      const filteredStories = allStories.filter(
        (story) => story.project_id === selectedProject.id
      )

      setUserStories(filteredStories)
    } catch (error) {
      console.error(error)
      alert("Could not connect to backend")
    } finally {
      setIsLoadingUserStories(false)
    }
  }

  const handleOpenUserStories = async () => {
    if (!selectedProject) {
      alert("Please open a project first")
      return
    }

    const token = localStorage.getItem("access_token")

    if (!token) {
      alert("Please login first")
      return
    }

    // Immediately open the section
    setShowUserStories(true)
    setShowChat(false)
    setShowDocuments(false)
    setSelectedUserStory(null)
    setSelectedDocument(null)

    // Load stories after opening the section
    await loadUserStories()
  }

  const generateUserStories = async () => {
    if (!selectedProject) {
      return
    }

    const token = localStorage.getItem("access_token")

    if (!token) {
      alert("Please login first")
      return
    }

    setIsGeneratingUserStories(true)

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/projects/${selectedProject.id}/user-stories/generate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.detail || "Could not generate user stories")
        return
      }

      await loadUserStories()

      let generatedStory: UserStory | null = null

      if (Array.isArray(data) && data.length > 0) {
        generatedStory = data[0] as UserStory
      } else if (
        data &&
        Array.isArray(data.user_stories) &&
        data.user_stories.length > 0
      ) {
        generatedStory = data.user_stories[0] as UserStory
      } else if (data && typeof data === "object" && "id" in data) {
        generatedStory = data as UserStory
      }

      if (
        generatedStory &&
        generatedStory.project_id === selectedProject.id
      ) {
        setSelectedUserStory(generatedStory)
      }

      alert("User Stories generated successfully!")
    } catch (error) {
      console.error(error)
      alert("Could not connect to backend")
    } finally {
      setIsGeneratingUserStories(false)
    }
  }

  const handleOpenChat = async () => {
    if (!selectedProject) {
      return
    }

    const token = localStorage.getItem("access_token")

    if (!token) {
      alert("Please login first")
      return
    }

    setShowChat(true)
    setShowDocuments(false)
    setShowUserStories(false)
    setSelectedDocument(null)
    setSelectedUserStory(null)
    setIsLoadingChat(true)

    try {
      const conversationsResponse = await fetch(
        `http://127.0.0.1:8000/projects/${selectedProject.id}/conversations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const conversationsData = await conversationsResponse.json()

      if (!conversationsResponse.ok) {
        alert(conversationsData.detail || "Could not load conversation")
        return
      }

      let activeConversationId: number | null = null

      if (Array.isArray(conversationsData) && conversationsData.length > 0) {
        const mostRecentConversation = conversationsData.reduce(
          (latest, current) => {
            const latestTime = new Date(
              latest.updated_at || latest.created_at
            ).getTime()
            const currentTime = new Date(
              current.updated_at || current.created_at
            ).getTime()
            return currentTime > latestTime ? current : latest
          }
        )

        activeConversationId = mostRecentConversation.id
      } else {
        const createResponse = await fetch(
          `http://127.0.0.1:8000/projects/${selectedProject.id}/conversations`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({}),
          }
        )

        const createData = await createResponse.json()

        if (!createResponse.ok) {
          alert(createData.detail || "Could not load conversation")
          return
        }

        activeConversationId = createData.id
      }

      if (!activeConversationId) {
        alert("Could not load conversation")
        return
      }

      setConversationId(activeConversationId)

      const messagesResponse = await fetch(
        `http://127.0.0.1:8000/projects/conversations/${activeConversationId}/messages`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      const messagesData = await messagesResponse.json()

      if (!messagesResponse.ok) {
        alert(messagesData.detail || "Could not load conversation")
        return
      }

      setMessages(messagesData || [])
    } catch (error) {
      console.error(error)
      alert("Could not connect to backend")
    } finally {
      setIsLoadingChat(false)
    }
  }

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !conversationId || isSendingMessage) {
      return
    }

    const token = localStorage.getItem("access_token")

    if (!token) {
      alert("Please login first")
      return
    }

    const content = messageInput.trim()

    setIsSendingMessage(true)
    setMessageInput("")

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/projects/conversations/${conversationId}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            role: "user",
            content: content,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        alert(data.detail || "Could not send message")
        setMessageInput(content)
        return
      }

      const userMessage: Message = {
        id: Date.now(),
        conversation_id: conversationId,
        role: "user",
        content: content,
        created_at: new Date().toISOString(),
      }

      setMessages((previousMessages) => [
        ...previousMessages,
        userMessage,
        data,
      ])
    } catch (error) {
      console.error(error)
      alert("Could not connect to backend")
      setMessageInput(content)
    } finally {
      setIsSendingMessage(false)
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

                <button
                  type="button"
                  onClick={handleOpenChat}
                  className="border rounded-xl p-5 text-left hover:shadow-md transition"
                >
                  <h3 className="font-bold text-gray-900">
                    AI Assistant
                  </h3>

                  <p className="text-sm text-gray-500 mt-2">
                    Generate software engineering artifacts with AI.
                  </p>

                  <p className="text-blue-600 font-semibold text-sm mt-4">
                    Open Assistant →
                  </p>
                </button>

                <button
                  type="button"
                  onClick={handleOpenDocuments}
                  className="border rounded-xl p-5 text-left hover:shadow-md transition"
                >
                  <h3 className="font-bold text-gray-900">
                    Documents
                  </h3>

                  <p className="text-sm text-gray-500 mt-2">
                    Generate and manage project documents.
                  </p>

                  <p className="text-blue-600 font-semibold text-sm mt-4">
                    Open Documents →
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    console.log("USER STORIES CLICKED")
                    handleOpenUserStories()
                  }}
                  className="border rounded-xl p-5 text-left hover:shadow-md transition"
                >
                  <h3 className="font-bold text-gray-900">
                    User Stories
                  </h3>

                  <p className="text-sm text-gray-500 mt-2">
                    Generate and manage Agile user stories.
                  </p>

                  <p className="text-blue-600 font-semibold text-sm mt-4">
                    Open User Stories →
                  </p>
                </button>

              </div>

              {showChat && (
                <div className="mt-8 bg-white border border-gray-200 rounded-xl overflow-hidden">

                  <div className="px-6 py-4 border-b bg-gray-50 flex justify-between items-center">

                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        AI Assistant
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        {selectedProject?.project_name}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowChat(false)}
                      className="text-gray-600 font-semibold hover:underline"
                    >
                      Close
                    </button>

                  </div>

                  <div className="h-[450px] overflow-y-auto p-6 space-y-4">

                    {isLoadingChat ? (
                      <div className="text-center py-10">
                        <p className="text-gray-500">
                          Loading conversation...
                        </p>
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="text-center py-10">
                        <p className="text-gray-500">
                          Start a conversation about your project.
                        </p>
                      </div>
                    ) : (
                      messages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${
                            message.role === "user"
                              ? "justify-end"
                              : "justify-start"
                          }`}
                        >
                          <div
                            className={`max-w-[75%] px-4 py-3 rounded-xl ${
                              message.role === "user"
                                ? "bg-blue-600 text-white"
                                : "bg-gray-100 text-gray-900"
                            }`}
                          >

                            <p className="text-xs font-semibold mb-1">
                              {message.role === "user"
                                ? "You"
                                : "AI Assistant"}
                            </p>

                            <p className="text-sm whitespace-pre-wrap">
                              {message.content}
                            </p>

                          </div>
                        </div>
                      ))
                    )}

                    {isSendingMessage && (
                      <div className="flex justify-start">
                        <div className="bg-gray-100 px-4 py-3 rounded-xl text-sm text-gray-500">
                          AI Assistant is thinking...
                        </div>
                      </div>
                    )}

                  </div>

                  <div className="border-t p-4">

                    <div className="flex gap-3">

                      <textarea
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        placeholder="Ask something about your project..."
                        rows={2}
                        disabled={isSendingMessage || isLoadingChat}
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />

                      <button
                        type="button"
                        onClick={handleSendMessage}
                        disabled={
                          isSendingMessage ||
                          isLoadingChat ||
                          !messageInput.trim() ||
                          !conversationId
                        }
                        className="bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSendingMessage ? "Sending..." : "Send"}
                      </button>

                    </div>

                    <p className="text-xs text-gray-400 mt-2">
                      Enter your request and click Send.
                    </p>

                  </div>

                </div>
              )}

              {showDocuments && (
                <div className="mt-8 bg-white border border-gray-200 rounded-xl overflow-hidden">

                  <div className="px-6 py-4 border-b bg-gray-50 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-gray-900">
                      Documents
                    </h3>

                    <button
                      type="button"
                      onClick={() => {
                        setShowDocuments(false)
                        setSelectedDocument(null)
                      }}
                      className="text-gray-600 font-semibold hover:underline"
                    >
                      Close
                    </button>
                  </div>

                  <div className="p-6">

                    <div className="mb-6">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">
                        Generate Document
                      </h4>

                      <div className="flex flex-wrap gap-2">

                        <button
                          type="button"
                          onClick={() => generateDocument("documents/srs", "SRS")}
                          disabled={isGeneratingDocument}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGeneratingDocument ? "Generating..." : "SRS"}
                        </button>

                        <button
                          type="button"
                          onClick={() => generateDocument("documents/architecture", "Architecture")}
                          disabled={isGeneratingDocument}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGeneratingDocument ? "Generating..." : "Architecture"}
                        </button>

                        <button
                          type="button"
                          onClick={() => generateDocument("documents/database-design", "Database Design")}
                          disabled={isGeneratingDocument}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGeneratingDocument ? "Generating..." : "Database Design"}
                        </button>

                        <button
                          type="button"
                          onClick={() => generateDocument("documents/api-specification", "API Specification")}
                          disabled={isGeneratingDocument}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGeneratingDocument ? "Generating..." : "API Specification"}
                        </button>

                        <button
                          type="button"
                          onClick={() => generateDocument("documents/ui-requirements", "UI Requirements")}
                          disabled={isGeneratingDocument}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGeneratingDocument ? "Generating..." : "UI Requirements"}
                        </button>

                        <button
                          type="button"
                          onClick={() => generateDocument("documents/test-cases", "Test Cases")}
                          disabled={isGeneratingDocument}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGeneratingDocument ? "Generating..." : "Test Cases"}
                        </button>

                        <button
                          type="button"
                          onClick={() => generateDocument("documents/risk-analysis", "Risk Analysis")}
                          disabled={isGeneratingDocument}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGeneratingDocument ? "Generating..." : "Risk Analysis"}
                        </button>

                        <button
                          type="button"
                          onClick={() => generateDocument("documents/future-enhancements", "Future Enhancements")}
                          disabled={isGeneratingDocument}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGeneratingDocument ? "Generating..." : "Future Enhancements"}
                        </button>

                      </div>

                      {isGeneratingDocument && (
                        <p className="text-sm text-blue-600 mt-3">
                          Generating document, please wait...
                        </p>
                      )}
                    </div>

                    {isLoadingDocuments ? (
                      <p className="text-gray-500 text-center py-10">
                        Loading documents...
                      </p>
                    ) : documents.length === 0 ? (
                      <p className="text-gray-500 text-center py-10">
                        No documents yet. Generate one using the buttons above.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {documents.map((doc) => (
                          <div
                            key={doc.id}
                            className="border border-gray-200 rounded-lg p-4"
                          >
                            <div className="flex justify-between items-center mb-2">
                              <h4 className="font-semibold text-gray-900">
                                {doc.document_type}
                              </h4>
                              <div className="flex items-center gap-3">
                                <span className="text-xs text-gray-500">
                                  v{doc.version}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setSelectedDocument(doc)}
                                  className="text-blue-600 text-xs font-semibold hover:underline"
                                >
                                  View
                                </button>
                              </div>
                            </div>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">
                              {doc.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedDocument && (
                      <div className="mt-6 border-t pt-6">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="text-lg font-bold text-gray-900">
                            {selectedDocument.document_type}{" "}
                            <span className="text-sm text-gray-500 font-normal">
                              (v{selectedDocument.version})
                            </span>
                          </h4>

                          <div className="flex items-center gap-2">

                            <button
                              type="button"
                              onClick={() => downloadDocument("pdf")}
                              className="bg-red-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-red-700"
                            >
                              Download PDF
                            </button>

                            <button
                              type="button"
                              onClick={() => downloadDocument("word")}
                              className="bg-blue-600 text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-blue-700"
                            >
                              Download Word
                            </button>

                            <button
                              type="button"
                              onClick={() => setSelectedDocument(null)}
                              className="text-gray-600 text-sm font-semibold hover:underline"
                            >
                              Close
                            </button>

                          </div>
                        </div>
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-[400px] overflow-y-auto">
                          <p className="text-sm text-gray-800 whitespace-pre-wrap">
                            {selectedDocument.content}
                          </p>
                        </div>
                      </div>
                    )}

                  </div>

                </div>
              )}

              {showUserStories && (
                <div className="mt-8 bg-white border border-gray-200 rounded-xl overflow-hidden">

                  <div className="px-6 py-4 border-b bg-gray-50 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-gray-900">
                      User Stories
                    </h3>

                    <button
                      type="button"
                      onClick={() => setShowUserStories(false)}
                      className="text-gray-600 font-semibold hover:underline"
                    >
                      Close
                    </button>
                  </div>

                  <div className="p-6">

                    <div className="mb-6 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={generateUserStories}
                        disabled={isGeneratingUserStories}
                        className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isGeneratingUserStories
                          ? "Generating User Stories..."
                          : "Generate User Stories"}
                      </button>

                      <button
                        type="button"
                        onClick={loadUserStories}
                        disabled={isLoadingUserStories}
                        className="text-blue-600 font-semibold hover:underline disabled:opacity-50"
                      >
                        Refresh
                      </button>
                    </div>

                    {isLoadingUserStories ? (
                      <p className="text-gray-500 text-center py-10">
                        Loading User Stories...
                      </p>
                    ) : userStories.length === 0 ? (
                      <div className="text-center py-10">
                        <p className="text-gray-500 mb-4">
                          No user stories have been generated for this project yet.
                        </p>
                        <button
                          type="button"
                          onClick={generateUserStories}
                          disabled={isGeneratingUserStories}
                          className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGeneratingUserStories
                            ? "Generating User Stories..."
                            : "Generate User Stories"}
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {userStories.map((story) => (
                          <div
                            key={story.id}
                            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                            onClick={() => setSelectedUserStory(story)}
                          >
                            <div className="flex justify-between items-start gap-3 mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                  #{story.id}
                                </span>
                                <h4 className="font-semibold text-gray-900">
                                  {story.title}
                                </h4>
                              </div>
                              <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full whitespace-nowrap">
                                {story.priority}
                              </span>
                            </div>

                            <p className="text-sm text-gray-600 line-clamp-3">
                              {story.description || "No description provided."}
                            </p>

                            <div className="mt-3 flex items-center justify-between">
                              <span className="text-xs text-gray-500">
                                Story Points: {story.story_points ?? "—"}
                              </span>
                              <span className="text-blue-600 text-xs font-semibold">
                                View Details →
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedUserStory && (
                      <div className="mt-6 border-t pt-6">
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="text-lg font-bold text-gray-900">
                            {selectedUserStory.title}
                          </h4>
                          <button
                            type="button"
                            onClick={() => setSelectedUserStory(null)}
                            className="text-gray-600 text-sm font-semibold hover:underline"
                          >
                            Close
                          </button>
                        </div>

                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-5 space-y-4 max-h-[500px] overflow-y-auto">

                          <div>
                            <h5 className="text-xs font-semibold text-gray-500 uppercase mb-1">
                              Description
                            </h5>
                            <p className="text-sm text-gray-800 whitespace-pre-wrap">
                              {selectedUserStory.description ||
                                "No description provided."}
                            </p>
                          </div>

                          <div>
                            <h5 className="text-xs font-semibold text-gray-500 uppercase mb-1">
                              Acceptance Criteria
                            </h5>
                            <p className="text-sm text-gray-800 whitespace-pre-wrap">
                              {selectedUserStory.acceptance_criteria ||
                                "No acceptance criteria provided."}
                            </p>
                          </div>

                          <div className="flex gap-8">
                            <div>
                              <h5 className="text-xs font-semibold text-gray-500 uppercase mb-1">
                                Priority
                              </h5>
                              <p className="text-sm text-gray-800">
                                {selectedUserStory.priority}
                              </p>
                            </div>

                            <div>
                              <h5 className="text-xs font-semibold text-gray-500 uppercase mb-1">
                                Story Points
                              </h5>
                              <p className="text-sm text-gray-800">
                                {selectedUserStory.story_points ?? "—"}
                              </p>
                            </div>

                            <div>
                              <h5 className="text-xs font-semibold text-gray-500 uppercase mb-1">
                                Story ID
                              </h5>
                              <p className="text-sm text-gray-800">
                                #{selectedUserStory.id}
                              </p>
                            </div>
                          </div>

                        </div>
                      </div>
                    )}

                  </div>

                </div>
              )}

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