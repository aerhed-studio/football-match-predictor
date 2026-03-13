'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter } from 'next/navigation'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // In a real implementation, this would make an API call to create the user
    try {
      // Mock signup process
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Simulate successful signup
      router.push('/login')
      router.refresh()
    } catch (err) {
      setError('An error occurred during signup')
    }
  }
  
  return (
    <div className="max-w-md mx-auto bg-slate-800 rounded-xl p-6 mt-8">
      <h1 className="text-2xl font-bold mb-6">Create Account</h1>
      
      {error && (
        <div className="mb-4 p-3 bg-red-900 text-red-100 rounded">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        
        <Button type="submit" className="w-full">Sign Up</Button>
      </form>
      
      <div className="mt-4 text-center">
        <p className="text-slate-400">
          Already have an account?{' '}
          <a href="/login" className="text-emerald-500 hover:underline">
            Login
          </a>
        </p>
      </div>
    </div>
  )
}