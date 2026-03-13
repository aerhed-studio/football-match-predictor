export function Footer() {
  return (
    <footer className="bg-slate-800 border-t border-slate-700 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center text-sm text-slate-400">
          © {new Date().getFullYear()} KickOdds. All rights reserved.
        </div>
      </div>
    </footer>
  )
}