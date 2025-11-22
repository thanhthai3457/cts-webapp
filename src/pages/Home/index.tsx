import { useAuthStore } from '../../store/useStore'
import { useNavigate } from 'react-router-dom'

const Home = () => {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Welcome, {user?.username}!
            </h1>
            <p className="text-gray-600 mt-2">
              You have successfully logged in to the system.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium"
          >
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-800 mb-2">
              Dashboard
            </h3>
            <p className="text-blue-600">Your main dashboard content</p>
          </div>

          <div className="bg-green-50 p-6 rounded-lg border border-green-200">
            <h3 className="text-lg font-semibold text-green-800 mb-2">
              Analytics
            </h3>
            <p className="text-green-600">View your analytics data</p>
          </div>

          <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
            <h3 className="text-lg font-semibold text-purple-800 mb-2">
              Settings
            </h3>
            <p className="text-purple-600">Manage your settings</p>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Home
