'use client'
import { useState, useEffect } from 'react'
import { createClient } from '../lib/supabase'
import { useRouter } from 'next/navigation'

export default function Dashboard() {
  const [applications, setApplications] = useState([])
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [date, setDate] = useState('')
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    checkUser()
    fetchApplications()
  }, [])

  async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) router.push('/')
  }

  async function fetchApplications() {
    const { data } = await supabase
      .from('applications')
      .select('*')
      .order('created_at', { ascending: false })
    setApplications(data || [])
    setLoading(false)
  }

  async function addApplication() {
    if (!company || !role || !date) return
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('applications').insert({
      user_id: user.id,
      company,
      role,
      applied_date: date,
      status: 'Applied'
    })
    setCompany('')
    setRole('')
    setDate('')
    fetchApplications()
  }

  async function updateStatus(id, status) {
    await supabase.from('applications').update({ status }).eq('id', id)
    fetchApplications()
  }

  async function deleteApplication(id) {
    await supabase.from('applications').delete().eq('id', id)
    fetchApplications()
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
  }

  const statusColors = {
    'Applied': 'bg-blue-100 text-blue-700',
    'Interview': 'bg-yellow-100 text-yellow-700',
    'Offer': 'bg-green-100 text-green-700',
    'Rejected': 'bg-red-100 text-red-700',
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">Job Tracker</h1>
        <button onClick={handleLogout} className="text-sm text-red-500 hover:underline">
          Logout
        </button>
      </nav>

      <div className="max-w-3xl mx-auto p-6">
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Add New Application</h2>
          <div className="grid grid-cols-1 gap-3">
            <input
              placeholder="Company name"
              value={company}
              onChange={e => setCompany(e.target.value)}
              className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              placeholder="Role / Position"
              value={role}
              onChange={e => setRole(e.target.value)}
              className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="border p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button
              onClick={addApplication}
              className="bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
            >
              Add Application
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4">
            My Applications ({applications.length})
          </h2>
          {loading ? (
            <p className="text-gray-400">Loading...</p>
          ) : applications.length === 0 ? (
            <p className="text-gray-400">No applications yet. Add one above.</p>
          ) : (
            <div className="space-y-3">
              {applications.map(app => (
                <div key={app.id} className="border rounded-lg p-4 flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">{app.company}</p>
                      <p className="text-sm text-gray-500">{app.role}</p>
                      <p className="text-xs text-gray-400">{app.applied_date}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[app.status]}`}>
                      {app.status}
                    </span>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {['Applied', 'Interview', 'Offer', 'Rejected'].map(s => (
                      <button
                        key={s}
                        onClick={() => updateStatus(app.id, s)}
                        className={`text-xs px-3 py-1 rounded-full border ${app.status === s ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-gray-100'}`}
                      >
                        {s}
                      </button>
                    ))}
                    <button
                      onClick={() => deleteApplication(app.id)}
                      className="text-xs px-3 py-1 rounded-full border border-red-300 text-red-500 hover:bg-red-50 ml-auto"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}