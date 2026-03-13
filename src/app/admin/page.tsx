export default function AdminPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4">System Health</h2>
          <p className="text-slate-400">Last API fetch: 2 hours ago</p>
          <p className="text-slate-400 mt-2">No errors in last 24 hours</p>
        </div>
        
        <div className="bg-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4">User Stats</h2>
          <p className="text-slate-400">Total Users: 124</p>
          <p className="text-slate-400 mt-2">Pro Users: 42</p>
        </div>
        
        <div className="bg-slate-800 rounded-xl p-6">
          <h2 className="text-xl font-bold mb-4">MRR</h2>
          <p className="text-emerald-500 text-3xl font-bold">£1,240</p>
          <p className="text-slate-400 mt-2">Monthly Recurring Revenue</p>
        </div>
      </div>
      
      <div className="mt-8 bg-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">Manual Refresh</h2>
        <button className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded">
          Trigger Data Refresh
        </button>
      </div>
    </div>
  )
}