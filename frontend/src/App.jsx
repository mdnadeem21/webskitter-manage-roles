import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './App.css'
import Login from './pages/Login'
import Register from './pages/Register'

function App() {
  const [count, setCount] = useState(0)
  // const navigate = useNavigate()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <h1 className="text-3xl text-center bg-orange-500 font-bold underline px-6 py-4 rounded-md text-white mb-8">
        Manage Roles...
      </h1>
      <div className="flex flex-col items-center gap-4">
        <button onClick={() => console.log('Login clicked')} className="px-6 py-3 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition">
          Login
        </button>
        <button onClick={() => console.log('Register clicked')} className="px-6 py-3 bg-green-600 text-white rounded-lg shadow hover:bg-green-700 transition">
          Register
        </button>
        <Register />
      </div>
    </div>
  )
}

export default App
